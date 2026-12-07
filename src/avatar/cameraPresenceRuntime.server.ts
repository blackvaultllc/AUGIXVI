/**
 * CAMERA PRESENCE RUNTIME — node-only, server-side. The living
 * half of the Camera Presence pass (owner orders 2026-11-26):
 *
 *   · HEARING — ffmpeg pulls each armed camera's audio on the
 *     core, in short WAV chunks; a chunk with real sound in it
 *     goes to the SAME local speech service the Parrot mic uses
 *     (faster-whisper on this machine). Silence is never sent —
 *     a speech model invents words out of quiet, and this house
 *     does not ship inventions. What a camera hears is recorded
 *     as words + which camera heard them: that attribution is
 *     known truth, because the audio came down that camera's
 *     own stream.
 *   · COMMANDS — a heard line that matches the camera command
 *     set executes HERE, through the one gated executor: the
 *     Permission Law (ownership + control grant on the card)
 *     and the ALL-STOP both stand in front of every send, the
 *     same as the device bridge. Speech that is not a camera
 *     command is left unrouted in the record; the stage polls
 *     it and feeds it to Anubis exactly like the local ear does.
 *   · PATROL — a timed left-right sweep pattern, re-read from
 *     the store every tick: a stop from any surface, a direct
 *     PTZ command, or the ALL-STOP ends it at once.
 *   · FOLLOW — measured motion between real frames drives the
 *     PTZ to keep the moving subject centered. The analyzer is
 *     asked, on its own strict yes/no, whether a person is in
 *     the frame; only its yes earns the word "person", and the
 *     follow's basis says which one it is standing on.
 *   · RECORDING — ffmpeg stream copy to a local file under the
 *     core's data folder. Nothing leaves the machine.
 *
 * Runtime handles (ffmpeg children, loop timers) live in this
 * module's memory; durable state lives in the presence store.
 * A loop that finds its state switched off — from any surface —
 * stops itself and cleans up. Nothing here runs on the Worker:
 * no node, no presence.
 */
import { getCameraStore, type StoredCamera } from "./cameraStore.server";
import { getCameraPresenceStore } from "./cameraPresenceStore.server";
import { cameraCanControl, findCameraBySerial, redetectCamera, type CameraLens, type CameraSighting } from "./cameras/cameraRegistry";
import {
  appearancePurgeFor,
  describeIntent,
  enterDarkState,
  exitDarkState,
  followMaySteer,
  followVelocity,
  hearsAnubisName,
  mayStrengthenVoiceprint,
  motionCentroidIn,
  parseCameraCommand,
  parseStrictYesNo,
  patrolVelocityAt,
  presenceFor,
  purgeAppearanceHistory,
  sleepPatrolState,
  speakerLabelFromVerdict,
  streamFollowsPtzFromCoverage,
  streamProbeNote,
  PERSON_CHECK_PROMPT,
  SAME_PERSON_PROMPT,
  VOICE_STRENGTHEN_MAX,
  type CameraCommandIntent,
  type CameraPresenceFile,
  type CameraPresenceState,
  type HearingEvent,
  type RecordingInfo,
  type SpeakerLabel,
  type WakeSnapshot,
} from "./cameras/cameraPresence";
import { SoundEventDetector, type DetectedSound } from "./soundWatch";
import {
  candidateFromSound,
  isSilentSensorCandidateSound,
  isSilentSensorMatch,
  silentSensorDraftText,
  silentSensorOnMatch,
  silentSensorSimilarity,
  silentSensorSoundReading,
  silentSensorTripText,
  soundFramesFromSamples,
  SILENT_SENSOR_DRAFT_ID_PREFIX,
  SILENT_SENSOR_NAME,
  SILENT_SENSOR_TRIP_ID_PREFIX,
  type SilentSensorPending,
} from "./cameras/silentSensor";
import {
  autonomousLookAt,
  crossExamLogText,
  sectorConfigFor,
  type CrossExamEntry,
} from "./cameras/sectorWatch";
import {
  applyEyeChange,
  describeEyeChange,
  type CameraEyeMode,
} from "./cameras/cameraEyes";
import { getSectorWatchStore } from "./sectorWatchStore.server";
import {
  addEscalationAction,
  advanceEscalation,
  alarmMayFire,
  answerWithGesture,
  assessHeardThreat,
  brainReplyToGesture,
  dangerLogText,
  describeCameraResponse,
  describeGesture,
  easedGestureStepsFor,
  easedPanGesture,
  gestureStepsFor,
  gradeDanger,
  interactionLight,
  isCameraNameWakeOnlyLine,
  isWakeOnlyLine,
  matchAgamossGoingDark,
  matchAgamossSleep,
  matchCameraNameWake,
  matchCameraResponse,
  matchConstructWake,
  matchWakePhrase,
  newEscalation,
  noGesture,
  numberGesture,
  readsAsQuestion,
  sweepGesture,
  voiceMayCommand,
  yesGesture,
  AGAMOSS_DANGER_ID_PREFIX,
  BRAIN_YESNO_SYSTEM,
  type AgamossEscalation,
  type CameraGestureKind,
  type CameraResponse,
  type GestureAnswer,
  type GestureChecks,
  type GestureStep,
} from "./cameras/agamoss";
import { BRAIN_ORDER, buildRequestBody } from "./brainOrder";

/* ------------------------------------------------------------------ */
/* Gates                                                               */
/* ------------------------------------------------------------------ */

/** The ALL-STOP, read from the device core — the same flag the
 *  device bridge checks on every request it serves. */
export async function allStopInForce(): Promise<boolean> {
  try {
    const { readDeviceCore } = await import("./devices/deviceStore.server");
    const read = await readDeviceCore(process.env);
    return read.available && read.state.allStop.active;
  } catch {
    return false;
  }
}

const ALL_STOP_NOTE =
  "Refused — the ALL-STOP is in force. The Captain releases it from his Devices window.";

async function loadCamera(cameraId: string): Promise<StoredCamera | null> {
  const store = await getCameraStore();
  if (!store) return null;
  return store.get(cameraId);
}

async function loadPresence(): Promise<{ file: CameraPresenceFile } | null> {
  const store = await getCameraPresenceStore();
  if (!store) return null;
  return { file: await store.read() };
}

/* ------------------------------------------------------------------ */
/* PTZ driving — one road, used by the executor, patrol, and follow    */
/* ------------------------------------------------------------------ */

interface PtzDoor {
  ptzUrl: string;
  profileToken: string;
}

async function resolvePtzDoor(camera: StoredCamera): Promise<PtzDoor | null> {
  const { onvifDeviceInfo, onvifProfiles } = await import("./cameras/onvifClient.server");
  const info = await onvifDeviceInfo(camera.host, camera.onvifPort, camera.username, camera.password ?? "");
  if (info.state !== "ok" || !info.value.ptzUrl || !info.value.mediaUrl) return null;
  const profiles = await onvifProfiles(info.value.mediaUrl, camera.username, camera.password ?? "");
  if (profiles.state !== "ok" || !profiles.value.length) return null;
  const profile = profiles.value.length > 1 ? profiles.value[1] : profiles.value[0];
  if (!profile) return null;
  return { ptzUrl: info.value.ptzUrl, profileToken: profile.token };
}

async function drivePtz(
  camera: StoredCamera,
  pan: number,
  tilt: number,
  stop: boolean,
): Promise<boolean> {
  const door = await resolvePtzDoor(camera);
  if (!door) return false;
  const { onvifPtzMove, onvifPtzStop } = await import("./cameras/onvifClient.server");
  const result = stop
    ? await onvifPtzStop(door.ptzUrl, camera.username, camera.password ?? "", door.profileToken)
    : await onvifPtzMove(door.ptzUrl, camera.username, camera.password ?? "", door.profileToken, {
        pan,
        tilt,
        zoom: 0,
      });
  return result.state === "ok";
}

/** A short, bounded nudge: move, then stop after the beat. */
async function nudgePtz(camera: StoredCamera, pan: number, tilt: number, ms = 650): Promise<boolean> {
  const moving = await drivePtz(camera, pan, tilt, false);
  if (!moving) return false;
  await new Promise((r) => setTimeout(r, ms));
  await drivePtz(camera, 0, 0, true);
  return true;
}

/**
 * The same nudge, exported for Sector Watch's judgment aim —
 * the caller gates it (control granted + ALL-STOP) exactly as
 * the follow loop gates its own steering.
 */
export async function nudgeCameraLens(
  camera: StoredCamera,
  pan: number,
  tilt: number,
  ms = 650,
): Promise<boolean> {
  return nudgePtz(camera, pan, tilt, ms);
}

function ptzLens(camera: StoredCamera): CameraLens | null {
  return camera.lenses.find((l) => l.kind === "ptz") ?? camera.lenses[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* The executor — every camera send this pass makes goes through here  */
/* ------------------------------------------------------------------ */

export interface ExecResult {
  ok: boolean;
  note: string;
}

export async function executeCameraIntent(
  intent: CameraCommandIntent,
  cameraNameFallback: string,
): Promise<ExecResult> {
  const camera = await loadCamera(intent.cameraId);
  if (!camera) return { ok: false, note: "That camera is not in the registry." };
  const name = camera.name || cameraNameFallback;

  // Recording is a core-side pull (the stream comes TO the core;
  // nothing is sent to the camera) — its gate is ownership, the
  // same gate as looking. Everything else is a SEND and stands
  // behind both Permission-Law flags and the ALL-STOP.
  if (intent.type === "record-start" || intent.type === "record-stop") {
    if (camera.ownerConfirmed !== true) {
      return { ok: false, note: "Recording refused — ownership is not confirmed on this camera's card." };
    }
    return intent.type === "record-start" ? startRecording(camera) : stopRecording(camera);
  }

  if (!cameraCanControl(camera)) {
    return {
      ok: false,
      note: "Refused — control is not granted for this camera. The Permission Law holds it to observation only.",
    };
  }
  if (await allStopInForce()) return { ok: false, note: ALL_STOP_NOTE };

  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, note: "No local presence store on this surface." };

  switch (intent.type) {
    case "ptz": {
      await stopPatrol(intent.cameraId, "a direct move replaced it");
      const ok = await nudgePtz(camera, intent.pan * 0.7, intent.tilt * 0.7);
      return { ok, note: ok ? describeIntent(intent, name) : "The camera did not accept the move." };
    }
    case "stop-motion": {
      await stopPatrol(intent.cameraId, "stopped by command");
      await stopFollow(intent.cameraId, "stopped by command");
      const ok = await drivePtz(camera, 0, 0, true);
      return { ok: true, note: ok ? describeIntent(intent, name) : "Motion state cleared; the stop itself got no answer." };
    }
    case "patrol-start": {
      await presenceStore.update((file) => {
        const state = presenceFor(file, intent.cameraId);
        state.patrol = { ...state.patrol, active: true, startedAt: Date.now(), autonomous: false };
        return { ...file, cameras: { ...file.cameras, [intent.cameraId]: state } };
      });
      ensurePatrolLoop(intent.cameraId);
      return { ok: true, note: describeIntent(intent, name) };
    }
    case "patrol-stop": {
      await stopPatrol(intent.cameraId, "stopped by command");
      return { ok: true, note: describeIntent(intent, name) };
    }
    case "follow-start": {
      const darkFile = await presenceStore.read();
      if (presenceFor(darkFile, intent.cameraId).dark.active) {
        return {
          ok: false,
          note: `Agamoss is dark at ${name} — it does not follow him while dark. His wake ends the dark.`,
        };
      }
      await stopPatrol(intent.cameraId, "follow replaced it");
      await presenceStore.update((file) => {
        const state = presenceFor(file, intent.cameraId);
        state.follow = { ...state.follow, active: true, startedAt: Date.now(), basis: null };
        return { ...file, cameras: { ...file.cameras, [intent.cameraId]: state } };
      });
      ensureFollowLoop(intent.cameraId);
      return { ok: true, note: describeIntent(intent, name) };
    }
    case "follow-stop": {
      await stopFollow(intent.cameraId, "stopped by command");
      return { ok: true, note: describeIntent(intent, name) };
    }
    case "spotlight": {
      return setSpotlight(camera, intent.on);
    }
    case "turn-to-speaker": {
      const loaded = await loadPresence();
      if (loaded && presenceFor(loaded.file, intent.cameraId).dark.active) {
        return {
          ok: false,
          note: `Agamoss is dark at ${name} — it does not turn to him while dark. His wake ends the dark.`,
        };
      }
      const centroid = loaded ? presenceFor(loaded.file, intent.cameraId).follow.lastCentroid : null;
      if (!centroid) {
        return { ok: false, note: `Heard his name through ${name}, but that camera has no last-seen position to turn to.` };
      }
      const velocity = followVelocity(centroid);
      if (!velocity) return { ok: true, note: `${name} is already facing where he was last seen.` };
      const ok = await nudgePtz(camera, velocity.pan, velocity.tilt);
      return { ok, note: ok ? describeIntent(intent, name) : "The camera did not accept the turn." };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Spotlight + unit tracking — only through doors the probe found      */
/* ------------------------------------------------------------------ */

export async function setSpotlight(camera: StoredCamera, on: boolean): Promise<ExecResult> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, note: "No local presence store on this surface." };
  const file = await presenceStore.read();
  const state = presenceFor(file, camera.id);
  const door = state.spotlight.door;
  if (!door) {
    return {
      ok: false,
      note: state.spotlight.probedAt
        ? `No switch to flip — ${state.spotlight.note}`
        : "The spotlight has not been probed on this camera yet. Run the presence probe first — Augie only flips switches the unit actually exposes.",
    };
  }
  const onvif = await import("./cameras/onvifClient.server");
  if (door.startsWith("aux:")) {
    const base = door.slice(4);
    const doorHandle = await resolvePtzDoor(camera);
    if (!doorHandle) return { ok: false, note: "The camera's PTZ door did not answer." };
    const result = await onvif.onvifPtzAuxiliary(
      doorHandle.ptzUrl,
      camera.username,
      camera.password ?? "",
      doorHandle.profileToken,
      `${base}|${on ? "On" : "Off"}`,
    );
    if (result.state !== "ok") return { ok: false, note: "The camera did not accept the spotlight command." };
  } else {
    // An imaging field is the door: rewrite that one field's value
    // in the unit's own settings block and hand the block back.
    const services = await onvif.onvifServices(camera.host, camera.onvifPort, camera.username, camera.password ?? "");
    if (services.state !== "ok") return { ok: false, note: "The camera's ONVIF door did not answer." };
    const imaging = services.value.find((s) => s.namespace.includes("/imaging/"));
    const media = services.value.find((s) => s.namespace.includes("/media/"));
    if (!imaging || !media) return { ok: false, note: "This camera offers no imaging service to write through." };
    const sources = await onvif.onvifVideoSources(media.xaddr, camera.username, camera.password ?? "");
    if (sources.state !== "ok" || !sources.value[0]) return { ok: false, note: "The camera named no video source." };
    const current = await onvif.onvifImagingSettings(imaging.xaddr, camera.username, camera.password ?? "", sources.value[0]);
    if (current.state !== "ok") return { ok: false, note: "The camera's imaging settings did not answer." };
    const blockMatch = /<(?:[a-zA-Z0-9]+:)?ImagingSettings[^>]*>([\s\S]*?)<\/(?:[a-zA-Z0-9]+:)?ImagingSettings>/.exec(current.value);
    if (!blockMatch?.[1]) return { ok: false, note: "The imaging settings came back in a shape Augie cannot safely rewrite." };
    const fieldRe = new RegExp(
      `(<(?:[a-zA-Z0-9]+:)?${door}[^>]*>)([^<]*)(</(?:[a-zA-Z0-9]+:)?${door}>)`,
    );
    if (!fieldRe.test(blockMatch[1])) return { ok: false, note: "The spotlight field the probe found is no longer in the settings." };
    const rewritten = blockMatch[1].replace(fieldRe, `$1${on ? "ON" : "OFF"}$3`);
    const written = await onvif.onvifSetImagingSettings(
      imaging.xaddr,
      camera.username,
      camera.password ?? "",
      sources.value[0],
      rewritten,
    );
    if (written.state !== "ok") {
      return { ok: false, note: "The camera refused the imaging write — the spotlight state is unchanged and unclaimed." };
    }
  }
  await presenceStore.update((f) => {
    const s = presenceFor(f, camera.id);
    s.spotlight = { ...s.spotlight, on };
    return { ...f, cameras: { ...f.cameras, [camera.id]: s } };
  });
  return { ok: true, note: `Spotlight ${on ? "on" : "off"} — set through the ${door.startsWith("aux:") ? "auxiliary" : "imaging"} door the probe found.` };
}

export async function setUnitTracking(camera: StoredCamera, on: boolean): Promise<ExecResult> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, note: "No local presence store on this surface." };
  const file = await presenceStore.read();
  const state = presenceFor(file, camera.id);
  const door = state.tracking.door;
  if (!door) {
    return {
      ok: false,
      note: state.tracking.probedAt
        ? `No switch to flip — ${state.tracking.note}`
        : "Unit tracking has not been probed on this camera yet. Run the presence probe first.",
    };
  }
  const [, configToken, itemName] = door.split(":");
  if (!configToken || !itemName) return { ok: false, note: "The stored tracking door is malformed — probe again." };
  const onvif = await import("./cameras/onvifClient.server");
  const services = await onvif.onvifServices(camera.host, camera.onvifPort, camera.username, camera.password ?? "");
  if (services.state !== "ok") return { ok: false, note: "The camera's ONVIF door did not answer." };
  const analytics = services.value.find((s) => s.namespace.includes("/analytics/"));
  if (!analytics) return { ok: false, note: "This camera no longer offers an analytics service." };
  const current = await onvif.onvifAnalyticsConfiguration(analytics.xaddr, camera.username, camera.password ?? "", configToken);
  if (current.state !== "ok") return { ok: false, note: "The analytics configuration did not answer." };
  const { flipAnalyticsEnable } = await import("./cameras/cameraPresence");
  const blockMatch = /<((?:[a-zA-Z0-9]+:)?Configuration)\b[^>]*>[\s\S]*?<\/\1>/.exec(current.value);
  if (!blockMatch) return { ok: false, note: "The configuration came back in a shape Augie cannot safely rewrite." };
  const flipped = flipAnalyticsEnable(blockMatch[0], itemName, on);
  if (!flipped) return { ok: false, note: "The tracking enable item the probe found is no longer in the configuration." };
  const written = await onvif.onvifSetAnalyticsConfiguration(analytics.xaddr, camera.username, camera.password ?? "", flipped);
  if (written.state !== "ok") return { ok: false, note: "The camera refused the tracking write — its state is unchanged and unclaimed." };
  await presenceStore.update((f) => {
    const s = presenceFor(f, camera.id);
    s.tracking = { ...s.tracking, on };
    return { ...f, cameras: { ...f.cameras, [camera.id]: s } };
  });
  return { ok: true, note: `The unit's own auto-tracking is ${on ? "on" : "off"} — set through its analytics door.` };
}

/* ------------------------------------------------------------------ */
/* AGAMOSS — wake sessions, the head code, and the alarm chain         */
/*                                                                     */
/* A session is the conversation at one camera: it opens ONLY    */
/* on a full wake phrase in the Captain's matched voice (the     */
/* pure gate in agamoss.ts), and while it stands, the camera's   */
/* spotlight is ON — the light state derives from the listening  */
/* state through interactionLight, never from a separate         */
/* toggle. The head answers from real checks only. The alarm     */
/* chain is a logged pipeline (agamoss.ts carries its law); the  */
/* Captain's own commands never enter it — they execute at       */
/* once, ahead of it, exactly as they always have.               */
/* ------------------------------------------------------------------ */

const gestureBusy = new Set<string>();

/** Play a gesture: timed ContinuousMove steps, each stopped clean. */
export async function playGesture(camera: StoredCamera, steps: GestureStep[]): Promise<boolean> {  if (gestureBusy.has(camera.id)) return false;
  if (await allStopInForce()) return false;
  gestureBusy.add(camera.id);
  try {
    await stopPatrol(camera.id, "a gesture replaced it");
    for (const step of steps) {
      if (step.velocity === 0) {
        await drivePtz(camera, 0, 0, true);
        await new Promise((r) => setTimeout(r, step.ms));
        continue;
      }
      const ok = await drivePtz(
        camera,
        step.axis === "pan" ? step.velocity : 0,
        step.axis === "tilt" ? step.velocity : 0,
        false,
      );
      if (!ok) {
        await drivePtz(camera, 0, 0, true);
        return false;
      }
      await new Promise((r) => setTimeout(r, step.ms));
    }
    await drivePtz(camera, 0, 0, true);
    return true;
  } finally {
    gestureBusy.delete(camera.id);
  }
}

async function playGestureAnswer(camera: StoredCamera, answer: GestureAnswer): Promise<boolean> {
  let steps: GestureStep[] | null;
  if (answer.kind === "yes") steps = yesGesture();
  else if (answer.kind === "no") steps = noGesture();
  else steps = numberGesture(answer.value);
  if (!steps) return false;
  return playGesture(camera, steps);
}

/**
 * A NAMED PTZ GESTURE, callable on its own (owner order
 * 2026-11-27: the PTZ cameras are little robots — they must be
 * able to gesture, the YES nod and the NO shake, as named
 * behaviors in the control layer for the constructs to answer
 * him with). Same gates as every camera send: the Permission
 * Law on the card, and the ALL-STOP. The behavior's steps are
 * the head code in agamoss.ts (CAMERA_GESTURES / gestureStepsFor).
 */
export async function playCameraGesture(
  cameraId: string,
  kind: CameraGestureKind,
): Promise<ExecResult> {
  const camera = await loadCamera(cameraId);
  if (!camera) return { ok: false, note: "That camera is not in the registry." };
  if (!cameraCanControl(camera)) {
    return { ok: false, note: `Refused — control is not granted on ${camera.name}, so its head does not move.` };
  }
  if (await allStopInForce()) return { ok: false, note: `Refused — the ALL-STOP is in force. ${ALL_STOP_NOTE}` };
  if (!ptzLens(camera)) return { ok: false, note: `${camera.name} has no movable lens — it cannot gesture.` };
  const played = await playGesture(camera, gestureStepsFor(kind));
  return played
    ? { ok: true, note: `${camera.name} ${describeGesture(kind)}.` }
    : { ok: false, note: `${camera.name} did not take the gesture — nothing is claimed.` };
}

/* ------------------------------------------------------------------ */
/* THE AGAMOSS RESPONSE MAP — execution (owner orders 2026-12-04)      */
/*                                                                     */
/* One name for the whole fleet: the pure map stands in                */
/* agamoss.ts (matchCameraResponse) and resolves at ANY hearing        */
/* camera; this is the wire side. Every response stands behind         */
/* the same gates as every camera send — the Permission Law on         */
/* the card, the ALL-STOP, a movable lens — and every refusal is       */
/* reported in plain words with nothing claimed. The movements         */
/* are the EASED profiles: a head answering, not PTZ machinery         */
/* stepping.                                                           */
/* ------------------------------------------------------------------ */

/** The trip home, through the same resolved PTZ door as every move. */
async function drivePtzHome(camera: StoredCamera): Promise<boolean> {
  const door = await resolvePtzDoor(camera);
  if (!door) return false;
  const { onvifPtzGotoHome } = await import("./cameras/onvifClient.server");
  const result = await onvifPtzGotoHome(
    door.ptzUrl,
    camera.username,
    camera.password ?? "",
    door.profileToken,
  );
  return result.state === "ok";
}

/**
 * Carry out one mapped response at the hearing camera and say
 * what happened, in the record's plain words. The gates are
 * checked here, once, for every kind — a response that cannot
 * run says why and moves nothing.
 */
async function runCameraResponse(camera: StoredCamera, response: CameraResponse): Promise<string> {
  const name = camera.name;
  if (!cameraCanControl(camera)) {
    return `Heard you at ${name}, Captain — but control is not granted on that camera, so she did not move. The Permission Law holds it to observation only.`;
  }
  if (await allStopInForce()) {
    return `Heard you at ${name}, Captain — but the ALL-STOP is in force, so she did not move. ${ALL_STOP_NOTE}`;
  }
  if (response.kind === "attend") {
    const turn = await executeCameraIntent({ type: "turn-to-speaker", cameraId: camera.id }, name);
    return turn.ok ? `${name} ${describeCameraResponse(response)}.` : turn.note;
  }
  if (!ptzLens(camera)) return `${name} has no movable lens — she cannot move her head.`;
  if (response.kind === "home") {
    const ok = await drivePtzHome(camera);
    return ok
      ? `${name} ${describeCameraResponse(response)}.`
      : `${name} did not take the trip home — her control door did not answer, or no home position is set on the unit. Nothing is claimed.`;
  }
  const steps =
    response.kind === "pan"
      ? easedPanGesture(response.direction)
      : response.kind === "sweep"
        ? sweepGesture()
        : easedGestureStepsFor(response.gesture);
  const played = await playGesture(camera, steps);
  return played
    ? `${name} ${describeCameraResponse(response)}.`
    : `${name} did not take the movement — her control door did not answer. Nothing is claimed.`;
}

/* ------------------------------------------------------------------ */
/* THE BRAIN'S YES/NO — a session question no real check can           */
/* answer rides to the construct's brain (owner order 2026-12-04).     */
/*                                                                     */
/* The road is the app's own brain routing, in the order the           */
/* Captain set for a camera: the LOCAL brain first — SENTINEL on       */
/* the core, asked on the same brain road the vision verdicts          */
/* use (brainBaseUrl + the Ollama door) — and when the local brain     */
/* cannot answer, the ONLINE brains in the construct's standing        */
/* order (brainOrder.ts: Groq → Gemini → OpenRouter → Mistral →       */
/* NVIDIA), asked with the pipe's own request shapes and the pipe's    */
/* own default models. A provider with no key is skipped exactly as    */
/* the pipe skips it. No new provider path is built here.              */
/*                                                                     */
/* The brain is ordered to begin with YES, NO, or UNCLEAR               */
/* (BRAIN_YESNO_SYSTEM); the verdict is read with the strict law       */
/* (brainReplyToGesture). Only a clear verdict moves her head.         */
/* Anything else is recorded as NO CLEAR ANSWER and she does           */
/* neither gesture — the honesty is the feature.                       */
/* ------------------------------------------------------------------ */

export interface BrainYesNoAnswer {
  /** True = yes, false = no, null = no clear answer from any brain. */
  verdict: boolean | null;
  /** Who answered, in plain words — null when nobody did. */
  source: string | null;
}

/** The pipe's default models (brainPipe.server.ts), per online brain.
 *  Raised with the pipe's own defaults, 2026-12-07 — see the
 *  brainPipe header for the survey and the live-list evidence. */
const BRAIN_YESNO_MODELS: Partial<Record<string, string>> = {
  groq: "openai/gpt-oss-120b",
  gemini: "gemini-flash-latest",
  openrouter: "anthropic/claude-sonnet-5.5",
  mistral: "mistral-large-latest",
  nvidia: "meta/llama-3.3-70b-instruct",
};

async function askLocalBrainYesNo(question: string): Promise<boolean | null> {
  try {
    const base = brainBaseUrl();
    const tagsRes = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(8000) });
    if (!tagsRes.ok) return null;
    const tags = (await tagsRes.json()) as { models?: { name?: string }[] };
    const installed = (tags.models ?? []).map((m) => m.name).filter((n): n is string => Boolean(n));
    const model =
      installed.find((n) => n === "sentinel:latest") ??
      installed.find((n) => !/(llava|vision|moondream|bakllava|minicpm-v|gemma3|qwen[0-9.]*vl)/i.test(n));
    if (!model) return null;
    const res = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify({
        model,
        stream: false,
        messages: [
          { role: "system", content: BRAIN_YESNO_SYSTEM },
          { role: "user", content: question },
        ],
        options: { num_predict: 24 },
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { message?: { content?: string } };
    const kind = brainReplyToGesture(data.message?.content ?? "");
    return kind === null ? null : kind === "yes";
  } catch {
    return null;
  }
}

async function askOnlineBrainYesNo(
  question: string,
): Promise<{ verdict: boolean | null; source: string | null }> {
  const messages = [
    { role: "system", content: BRAIN_YESNO_SYSTEM },
    { role: "user", content: question },
  ];
  for (const brain of BRAIN_ORDER) {
    if (brain === "ollama") continue; // the local brain was already asked on its own road
    const model = BRAIN_YESNO_MODELS[brain];
    if (!model) continue;
    const request = buildRequestBody(brain, model, messages);
    if (!request) continue; // no key for this brain — the pipe skips it the same way
    try {
      const res = await fetch(request.url, {
        method: "POST",
        headers: request.headers,
        body: request.body,
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) continue;
      const payload = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        choices?: { message?: { content?: string } }[];
        message?: { content?: string };
      };
      const text =
        payload.candidates?.[0]?.content?.parts?.[0]?.text ??
        payload.choices?.[0]?.message?.content ??
        payload.message?.content ??
        "";
      const kind = brainReplyToGesture(text);
      if (kind !== null) return { verdict: kind === "yes", source: brain };
    } catch {
      // an unreachable brain is a skipped brain — the next one is asked
    }
  }
  return { verdict: null, source: null };
}

/**
 * Ask the construct's brain a yes/no question for a camera
 * session: local SENTINEL first, the online brains when the
 * local one cannot answer. Null verdict = no clear answer
 * anywhere, and the caller moves nothing.
 */
export async function askBrainYesNo(question: string): Promise<BrainYesNoAnswer> {
  const local = await askLocalBrainYesNo(question);
  if (local !== null) return { verdict: local, source: "the local brain (SENTINEL)" };
  const online = await askOnlineBrainYesNo(question);
  if (online.verdict !== null && online.source) {
    return { verdict: online.verdict, source: `the online brain (${online.source})` };
  }
  return { verdict: null, source: null };
}

/* ------------------------------------------------------------------ */
/* THE EYES — changes go through the law, and land in the log          */
/* ------------------------------------------------------------------ */

/**
 * Change a camera's eyes (owner order 2026-11-27: red always;
 * a construct changes them only to see something better, and
 * the change is logged with its reason). The pure law
 * (cameraEyes.ts) refuses a change with no reason or no one
 * standing behind it — refused here in plain words, and the
 * eyes stay where they were. There is no off to ask for.
 */
export async function setCameraEyes(
  cameraId: string,
  mode: CameraEyeMode,
  by: string,
  reason: string,
): Promise<ExecResult> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, note: "No local presence store — the eye change cannot be recorded, so it is not made." };
  const camera = await loadCamera(cameraId);
  if (!camera) return { ok: false, note: "That camera is not in the registry." };
  let note = "";
  const next = await presenceStore.update((file) => {
    const state = presenceFor(file, cameraId);
    const applied = applyEyeChange(state.eyes, {
      id: `eye-${cameraId}-${Date.now()}`,
      at: Date.now(),
      cameraId,
      cameraName: camera.name,
      to: mode,
      by,
      reason,
    });
    if (!applied) {
      note =
        state.eyes.mode === mode
          ? `${camera.name}'s eyes already stand at ${mode} — nothing changed, nothing logged.`
          : "Refused — an eye change needs who made it and why, in plain words. The eyes stay where they were.";
      return file;
    }
    note = describeEyeChange(applied.entry);
    return {
      ...file,
      cameras: { ...file.cameras, [cameraId]: { ...state, eyes: applied.state } },
      eyeChanges: [applied.entry, ...file.eyeChanges].slice(0, 60),
    };
  });
  void next;
  return { ok: note.startsWith(`${camera.name}:`), note };
}

/* ------------------------------------------------------------------ */
/* SERIAL RE-DETECTION (owner order 2026-11-27)                        */
/*                                                                     */
/* The registry knows a camera by its serial. When a unit is           */
/* sighted at a candidate address, the core asks the unit at           */
/* that address who it is (ONVIF device information, with the          */
/* registered camera's own credentials). If the serial it              */
/* answers with is a REGISTERED serial, the registration               */
/* re-attaches: same id, same name, same Permission Law flags —        */
/* new address — and the presence reconcile resumes running it         */
/* (hearing / patrol / follow re-arm from the record). A serial        */
/* that matches nothing is reported as unknown and nothing is          */
/* registered, moved, or removed: removal is the Captain's             */
/* explicit sell/remove order, and it lives nowhere in this            */
/* path.                                                               */
/* ------------------------------------------------------------------ */

export async function redetectCameraAtHost(candidateHost: string, onvifPort?: number): Promise<ExecResult> {
  const cameraStore = await getCameraStore();
  if (!cameraStore) return { ok: false, note: "No local camera store — re-detection cannot run here." };
  const host = candidateHost.trim();
  if (!host) return { ok: false, note: "No candidate address was given — there is nothing to ask." };
  const registered = await cameraStore.list();
  const withSerial = registered.filter((c) => c.serial);
  if (withSerial.length === 0) {
    return { ok: false, note: "No registered camera carries a serial yet — re-detection has no identity to match against. A camera's serial is recorded when its probe first reads it." };
  }
  const { onvifDeviceInfo } = await import("./cameras/onvifClient.server");
  // Ask the unit at the candidate address to identify itself,
  // trying each registered camera's credentials in turn — the
  // unit answers only to its own login.
  for (const candidate of withSerial) {
    const info = await onvifDeviceInfo(host, onvifPort ?? candidate.onvifPort, candidate.username, candidate.password ?? "");
    if (info.state !== "ok" || !info.value.serial) continue;
    const match = findCameraBySerial(registered, info.value.serial);
    if (!match) {
      return {
        ok: false,
        note: `A unit at ${host} reported serial ${info.value.serial}, which is not in the registry — nothing was registered, moved, or removed.`,
      };
    }
    const updated = redetectCamera(match, {
      serial: info.value.serial,
      host,
      onvifPort: onvifPort ?? match.onvifPort,
      manufacturer: info.value.manufacturer,
      model: info.value.model,
      firmware: info.value.firmware,
    });
    if (!updated) continue;
    await cameraStore.upsert(updated);
    await reconcilePresence();
    return {
      ok: true,
      note:
        updated.host === match.host && match.host === host
          ? `${match.name} answered at ${host} under its registered serial — it stands confirmed at its address, and its armed presence resumed.`
          : `${match.name} re-detected by its serial at ${host} (it was registered at ${match.host}) — the registration moved with it, same name, same permissions, and its armed presence resumed.`,
    };
  }
  return {
    ok: false,
    note: `Nothing at ${host} answered as a registered camera — no registered serial was read there. The registrations stand exactly as they were.`,
  };
}

/** A conversation at a camera ends after this long without his voice. */
export const AGAMOSS_SESSION_IDLE_MS = 45_000;

interface AgamossSession {
  startedAt: number;
  lastHeardAt: number;
  /** The session itself lit the spotlight — so the session puts it out. */
  lightOwned: boolean;
}

const agamossSessions = new Map<string, AgamossSession>();
let agamossSweeper: NodeJS.Timeout | null = null;

export function agamossSessionLive(cameraId: string): boolean {
  return agamossSessions.has(cameraId);
}

function touchAgamossSession(cameraId: string): void {
  const session = agamossSessions.get(cameraId);
  if (session) session.lastHeardAt = Date.now();
}

function ensureAgamossSweeper(): void {
  if (agamossSweeper) return;
  agamossSweeper = setInterval(() => {
    const now = Date.now();
    for (const [cameraId, session] of [...agamossSessions.entries()]) {
      if (now - session.lastHeardAt > AGAMOSS_SESSION_IDLE_MS) {
        void endAgamossSession(cameraId);
      }
    }
  }, 5000);
}

/**
 * WAKE SNAPSHOT (owner order 2026-12-04): as a session opens
 * — or as a voice that is not his tries to open one — one
 * frame off the hearing camera's own stream is filed beside
 * the record, so the record shows who the camera was
 * attending to. The frame rides RTSP (grabSnapshot), never
 * ONVIF, and the binding is the voiceprint's verdict plus
 * this picture on HIS record: no face recognition, no
 * template, no matching — the picture is stored, never
 * analyzed. A frame that never comes back files no record:
 * a snapshot is claimed only when it exists on disk.
 */
async function captureWakeSnapshot(
  camera: StoredCamera,
  speaker: SpeakerLabel | null,
  attributed: boolean,
): Promise<void> {
  try {
    const presenceStore = await getCameraPresenceStore();
    if (!presenceStore) return;
    const lens = ptzLens(camera);
    if (!lens) return;
    const { grabSnapshot } = await import("./cameras/cameraBridge.server");
    const frame = await grabSnapshot(camera, lens, 10_000);
    if (!frame) return;
    const now = Date.now();
    const fileName = `wake-${now}-${camera.id}.jpg`;
    const dir = `${presenceStore.dataDirectory}/wake-snapshots`;
    const fs = await import("node:fs/promises");
    await fs.mkdir(dir, { recursive: true, mode: 0o700 });
    await fs.writeFile(`${dir}/${fileName}`, frame, { mode: 0o600 });
    const record: WakeSnapshot = {
      id: `wake-${now}-${camera.id}`,
      at: now,
      cameraId: camera.id,
      cameraName: camera.name,
      file: fileName,
      speaker,
      attributed,
      note: attributed
        ? `Filed as ${camera.name} woke for the Captain — the frame that camera saw as his matched voice opened the session.`
        : "Filed unattributed: a wake-shaped line in a voice that did not match the Captain's voiceprint, or drew no verdict. Nothing was activated, lit, or moved — the picture stands on the record only.",
    };
    await presenceStore.update((f) => ({ ...f, wakeSnapshots: [record, ...f.wakeSnapshots] }));
  } catch {
    // A snapshot is a passenger on the wake road, never its driver.
  }
}

async function startAgamossSession(
  camera: StoredCamera,
  state: CameraPresenceState,
  wakeName: string = "Agamoss",
): Promise<string> {
  const existing = agamossSessions.get(camera.id);
  if (existing) {
    existing.lastHeardAt = Date.now();
    return `${wakeName} is already awake at ${camera.name} — spotlight on, listening.`;
  }
  const session: AgamossSession = { startedAt: Date.now(), lastHeardAt: Date.now(), lightOwned: false };
  agamossSessions.set(camera.id, session);
  ensureAgamossSweeper();
  // A WAKE ENDS THE DARK (owner order 2026-12-04): every road
  // into a session passes through here, so the dark lifts
  // here — on his wake, and only on his wake.
  {
    const presenceStore = await getCameraPresenceStore();
    if (presenceStore) {
      await presenceStore.update((f) => {
        const s = presenceFor(f, camera.id);
        if (!s.dark.active) return f;
        return { ...f, cameras: { ...f.cameras, [camera.id]: exitDarkState(s) } };
      });
    }
  }
  // The wake files its snapshot — attributed, on his voice.
  void captureWakeSnapshot(camera, "captain", true);
  // THE SPOTLIGHT IS THE LISTENING PROOF — derived, not toggled:
  // listening ⇒ on, driven through the door the probe found.
  // No door ⇒ the note says the proof cannot be shown here.
  const light = interactionLight({ listening: true, spotlightDoor: state.spotlight.door });
  let lightNote: string;
  if (light.canDrive) {
    const lit = await setSpotlight(camera, true);
    session.lightOwned = lit.ok;
    lightNote = lit.ok ? "Spotlight on." : `The spotlight door did not answer — ${lit.note}`;
  } else {
    lightNote = light.note;
  }
  // Turn toward the speaker as far as the presence data
  // supports: the follow record's last measured position.
  let turnNote = "";
  if (state.follow.lastCentroid) {
    const turn = await executeCameraIntent({ type: "turn-to-speaker", cameraId: camera.id }, camera.name);
    if (turn.ok) turnNote = " Turned toward where you were last seen.";
  }
  // The wake confirmation — one YES nod.
  const nodded = await playGesture(camera, yesGesture());
  return (
    `${wakeName} woke at ${camera.name}. ${lightNote}${turnNote} ` +
    (nodded
      ? `${wakeName === "Agamoss" ? "He" : "She"} nodded yes — awake and listening.`
      : "The wake nod did not complete — the camera did not take the gesture.")
  );
}

export async function endAgamossSession(cameraId: string): Promise<void> {
  const session = agamossSessions.get(cameraId);
  if (!session) return;
  agamossSessions.delete(cameraId);
  if (session.lightOwned) {
    const camera = await loadCamera(cameraId);
    if (camera) await setSpotlight(camera, false);
  }
}

/* ------------------------------------------------------------------ */
/* SLEEP AND GOING DARK (owner orders 2026-12-04) — the fleet's two    */
/* standing-down orders, executed at the hearing camera. Both ride     */
/* the Captain's matched voice alone: handleHeard reaches these        */
/* only inside the Captain branch, behind voiceMayCommand.             */
/* ------------------------------------------------------------------ */

/**
 * "Agamoss sleep": the session ends and the camera returns
 * to its regular mode — the patrol armed by his word,
 * sweeping and watching on its own. Sleep is not off. The
 * patrol arm rides the same gates as every send (control
 * granted, no ALL-STOP); the session's end does not — a
 * conversation is the core's to close on his word regardless.
 * Sleep does NOT lift the dark: the dark ends on a wake.
 */
async function agamossSleep(camera: StoredCamera, state: CameraPresenceState): Promise<string> {
  await endAgamossSession(camera.id);
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) {
    return `Agamoss's session at ${camera.name} is ended, Captain — but there is no presence store on this surface, so the patrol arm is not claimed.`;
  }
  let patrolNote: string;
  if (!cameraCanControl(camera)) {
    patrolNote =
      "control is not granted on that camera, so the patrol could not be armed from here — the camera keeps the watch state it already stands in";
  } else if (await allStopInForce()) {
    patrolNote = `the ALL-STOP is in force, so the patrol stands down with everything else. ${ALL_STOP_NOTE}`;
  } else {
    await presenceStore.update((f) => {
      const s = sleepPatrolState(presenceFor(f, camera.id), Date.now());
      return { ...f, cameras: { ...f.cameras, [camera.id]: s } };
    });
    ensurePatrolLoop(camera.id);
    patrolNote =
      "the camera is back on its regular watch — patrolling, sweeping, watching on its own. It is not off";
  }
  const darkNote = state.dark.active
    ? " The dark still stands over this post — it ends on your wake, not on sleep."
    : "";
  return `Agamoss sleeps at ${camera.name} — the session is ended, and ${patrolNote}.${darkNote}`;
}

/**
 * "Agamoss going dark" — the exact phrase. The dark falls in
 * this order: the session ends; the follow stands down; a
 * live recording is stopped so its footage joins the purge;
 * his appearance history at this camera is DELETED from the
 * record and from disk (the standing definition, 2026-11-27);
 * the dark state is set with the follow's picture of him
 * wiped; then — through the control gates, like every send —
 * the head turns to the door (the unit's home position) and
 * the patrol stands at full. The privacy half (session,
 * follow, purge, the dark itself) is core-side and stands on
 * his word alone; the movement half reports plainly when a
 * gate holds it. The danger law never sleeps: it stands in
 * front of the hearing pipeline, dark or not.
 */
async function enterAgamossDark(camera: StoredCamera): Promise<string> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) {
    return `Heard you at ${camera.name}, Captain — but there is no presence store on this surface, so the dark could not be set or recorded. Nothing is claimed.`;
  }
  await endAgamossSession(camera.id);
  await stopFollow(camera.id, "going dark — the camera no longer follows him");
  if (recordingLive(camera.id)) await stopRecording(camera);

  const canControl = cameraCanControl(camera);
  const stopped = await allStopInForce();
  const armPatrol = canControl && !stopped;

  const before = await presenceStore.read();
  const purge = appearancePurgeFor(before, camera.id);
  const now = Date.now();
  await presenceStore.update((f) => {
    const purged = purgeAppearanceHistory(f, camera.id);
    const s = enterDarkState(presenceFor(purged, camera.id), now, armPatrol);
    return { ...purged, cameras: { ...purged.cameras, [camera.id]: s } };
  });
  const fs = await import("node:fs/promises");
  for (const name of purge.recordingFiles) {
    await fs.unlink(`${presenceStore.dataDirectory}/camera-recordings/${name}`).catch(() => undefined);
  }
  for (const name of purge.snapshotFiles) {
    await fs.unlink(`${presenceStore.dataDirectory}/wake-snapshots/${name}`).catch(() => undefined);
  }
  if (armPatrol) ensurePatrolLoop(camera.id);

  const purgeNote =
    purge.recordingsRemoved + purge.snapshotsRemoved > 0
      ? ` His appearance history at this camera is deleted — ${purge.recordingsRemoved} recording${purge.recordingsRemoved === 1 ? "" : "s"} and ${purge.snapshotsRemoved} wake snapshot${purge.snapshotsRemoved === 1 ? "" : "s"} removed from the record and from disk.`
      : " No recordings or wake snapshots of him stood at this camera — the purge had nothing to delete, and the follow's picture of him is wiped.";
  let aimNote: string;
  if (!canControl) {
    aimNote =
      "Control is not granted on this camera, so the turn to the door and the patrol arm were held — the dark itself stands: no attending, no following.";
  } else if (stopped) {
    aimNote = `The ALL-STOP is in force, so the turn to the door and the patrol arm were held. ${ALL_STOP_NOTE} The dark itself stands: no attending, no following.`;
  } else {
    const home = ptzLens(camera) ? await drivePtzHome(camera) : false;
    aimNote = home
      ? "She turned to the door — her home position — and the patrol stands at full, the danger law with it. Nothing gets close to him while he focuses."
      : "Her turn to the door did not complete — the control door did not answer, and nothing about the turn is claimed. The dark stands regardless: no attending, no following, the patrol record armed at full.";
  }
  return `Agamoss is dark at ${camera.name}. The camera watches but does not watch him. ${aimNote}${purgeNote} His wake ends the dark.`;
}

/* ------------------------- gesture checks ------------------------- */

let weatherCache: {
  at: number;
  value: { temperatureF: number; rainChancePercent: number | null } | null;
} | null = null;

/**
 * The core's weather reading for gesture answers — the same
 * public feed the house's live feeds use (open-meteo), read
 * for the Captain's home coordinates when the core carries
 * them (AUGIE_HOME_LAT / AUGIE_HOME_LON). No coordinates or a
 * failed fetch = NO SOURCE, and a weather question then gets
 * no gesture — never a guessed sky.
 */
async function coreWeather(): Promise<{ temperatureF: number; rainChancePercent: number | null } | null> {
  if (weatherCache && Date.now() - weatherCache.at < 10 * 60_000) return weatherCache.value;
  const lat = Number(process.env["AUGIE_HOME_LAT"]);
  const lon = Number(process.env["AUGIE_HOME_LON"]);
  let value: { temperatureF: number; rainChancePercent: number | null } | null = null;
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&hourly=precipitation_probability&forecast_days=1&temperature_unit=fahrenheit`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          current?: { temperature_2m?: number };
          hourly?: { precipitation_probability?: (number | null)[] };
        };
        const temp = data.current?.temperature_2m;
        if (typeof temp === "number") {
          const probs = (data.hourly?.precipitation_probability ?? []).filter(
            (n): n is number => typeof n === "number",
          );
          value = {
            temperatureF: temp,
            rainChancePercent: probs.length > 0 ? Math.max(...probs) : null,
          };
        }
      }
    } catch {
      value = null;
    }
  }
  weatherCache = { at: Date.now(), value };
  return value;
}

async function gestureChecks(state: CameraPresenceState): Promise<GestureChecks> {
  const weather = await coreWeather();
  return {
    heardCaptain: true,
    // Only the analyzer's person basis spends as a person
    // answer; measured movement alone stays null (no reading).
    personPresent: state.follow.basis === "person" ? true : null,
    rainChancePercent: weather?.rainChancePercent ?? null,
    temperatureF: weather?.temperatureF ?? null,
  };
}

/* ------------------------- the alarm chain ------------------------- */

/**
 * Run the alarm chain for a pure-danger flag. The gate is
 * checked FIRST: a non-danger signal returns null and writes
 * nothing — this path cannot be reached by anything else. The
 * chain is written stage by stage into the escalation record:
 * flagged → (the flag's sector-log line lands, from which
 * Anubis's SYSTEM inbox entry derives — the notification) →
 * deity review → chain-approved, and only then is the alarm
 * action written, so its chain-approved stamp is computed
 * from a completed chain. The alarm action itself is this
 * house's top-tier alert path: the sector event + the inbox
 * entry + the core events record. No physical siren actuator
 * exists in the core to drive, and the action entry says so.
 */
export async function raiseAgamossDanger(
  camera: StoredCamera,
  signals: { weaponConfirmed: boolean; threatTowardKhadija: boolean },
  reason: string,
): Promise<string | null> {
  if (!alarmMayFire(gradeDanger(signals))) return null;
  const presenceStore = await getCameraPresenceStore();
  const sectorStore = await getSectorWatchStore();
  if (!presenceStore || !sectorStore) return null;
  const now = Date.now();
  const id = `${AGAMOSS_DANGER_ID_PREFIX}${now}-${camera.id}`;
  let rec: AgamossEscalation = newEscalation({
    id,
    at: now,
    cameraId: camera.id,
    cameraName: camera.name,
    reason,
  });
  await presenceStore.update((f) => ({
    ...f,
    agamoss: { ...f.agamoss, escalations: [rec, ...f.agamoss.escalations] },
  }));
  const sectorFile = await sectorStore.read();
  const zone = sectorConfigFor(sectorFile.settings, camera.id).zone;
  await sectorStore.update((f) => ({
    ...f,
    log: [
      {
        id,
        at: now,
        cameraId: camera.id,
        cameraName: camera.name,
        zone,
        kind: "event" as const,
        text: dangerLogText(camera.name, reason),
      },
      ...f.log,
    ],
  }));
  rec = advanceEscalation(rec, "anubis-notified", Date.now());
  rec = advanceEscalation(rec, "deity-review", Date.now());
  rec = advanceEscalation(rec, "chain-approved", Date.now());
  rec = addEscalationAction(
    rec,
    "Alarm action raised: the danger stands as a top-tier sector event and a SYSTEM entry in Anubis's inbox, and the watch keeps recording. No physical siren actuator exists in the core to drive — the alarm is this alert path, stated plainly.",
    Date.now(),
  );
  const finalRec = rec;
  await presenceStore.update((f) => ({
    ...f,
    agamoss: {
      ...f.agamoss,
      escalations: f.agamoss.escalations.map((e) => (e.id === id ? finalRec : e)),
    },
  }));
  try {
    const { appendAugieEvent } = await import("./eventsLog.server");
    await appendAugieEvent({
      type: "note",
      summary: `Agamoss DANGER FLAG at ${camera.name}`,
      detail: `${reason} Chain: flagged → Anubis notified → deity review → chain-approved alarm action.`,
    });
  } catch {
    // the chain's own records stand; the events log is a mirror
  }
  return "the alarm chain ran — flagged by Agamoss, Anubis notified, recorded for deity review, alarm action chain-approved";
}

/** Concerning words: recorded as a watch-log draft. Never an alarm, never an event. */
async function writeAgamossConcern(camera: StoredCamera, matched: string): Promise<void> {
  const sectorStore = await getSectorWatchStore();
  if (!sectorStore) return;
  const sectorFile = await sectorStore.read();
  const zone = sectorConfigFor(sectorFile.settings, camera.id).zone;
  await sectorStore.update((f) => ({
    ...f,
    log: [
      {
        id: `agamoss-concern-${Date.now()}-${camera.id}`,
        at: Date.now(),
        cameraId: camera.id,
        cameraName: camera.name,
        zone,
        kind: "draft" as const,
        text: `${camera.name}: concerning words heard through the camera — ${matched}. Recorded as a draft in the watch log. NOT an alarm: the pure-danger grade was not met (no confirmed weapon; no threat toward Khadija from a voice that is not the Captain's).`,
      },
      ...f.log,
    ],
  }));
}

/* ------------------------------------------------------------------ */
/* Patrol loop                                                         */
/* ------------------------------------------------------------------ */

const patrolLoops = new Map<string, { timer: NodeJS.Timeout; lastSent: number | null; lastLookIndex: number | null }>();

export function ensurePatrolLoop(cameraId: string): void {
  if (patrolLoops.has(cameraId)) return;
  const loop = { timer: null as unknown as NodeJS.Timeout, lastSent: null as number | null, lastLookIndex: null as number | null };
  const tick = async () => {
    try {
      const presenceStore = await getCameraPresenceStore();
      const cameraStore = await getCameraStore();
      if (!presenceStore || !cameraStore) return endLoop();
      const file = await presenceStore.read();
      const state = presenceFor(file, cameraId);
      if (!state.patrol.active || state.patrol.startedAt === null) return endLoop();
      const camera = await cameraStore.get(cameraId);
      if (!camera || !cameraCanControl(camera)) return endLoop();
      if (await allStopInForce()) {
        // The ALL-STOP ends patrol outright — it does not pause it.
        await stopPatrol(cameraId, "the ALL-STOP ended it");
        return;
      }
      const wanted = patrolVelocityAt(Date.now() - state.patrol.startedAt, state.patrol.sweepMs);
      if (wanted !== loop.lastSent) {
        if (wanted === 0) {
          await drivePtz(camera, 0, 0, true);
        } else {
          await drivePtz(camera, wanted, 0, false);
        }
        loop.lastSent = wanted;
      }
      // AUTONOMY (2026-11-27): while autonomy stands on, the
      // patrol's legs are the camera's own look targets in its
      // zone — when the autonomous look steps to a new target,
      // the head nudges toward that target's step. The sweep
      // above still runs between targets; autonomy chooses
      // WHERE it rests its gaze, inside the zone, always.
      const sectorStore = await getSectorWatchStore();
      if (sectorStore) {
        const sectorFile = await sectorStore.read();
        if (sectorFile.settings.autonomy.enabled) {
          const zone = sectorConfigFor(sectorFile.settings, cameraId).zone;
          const look = autonomousLookAt(zone, Date.now() - state.patrol.startedAt);
          if (look.targetIndex !== loop.lastLookIndex) {
            loop.lastLookIndex = look.targetIndex;
            if (look.pan !== 0) {
              await drivePtz(camera, look.pan, 0, false);
              await new Promise((r) => setTimeout(r, 600));
              await drivePtz(camera, 0, 0, true);
              loop.lastSent = null; // the sweep re-decides next tick from its own pattern
            }
          }
        }
      }
    } catch {
      // a failed tick never kills the loop silently into a stuck
      // camera: the next tick re-reads the state and re-decides.
    }
  };
  const endLoop = () => {
    clearInterval(loop.timer);
    patrolLoops.delete(cameraId);
  };
  loop.timer = setInterval(() => void tick(), 1000);
  patrolLoops.set(cameraId, loop);
  void tick();
}

export async function stopPatrol(cameraId: string, _reason: string): Promise<void> {
  const loop = patrolLoops.get(cameraId);
  if (loop) {
    clearInterval(loop.timer);
    patrolLoops.delete(cameraId);
  }
  const presenceStore = await getCameraPresenceStore();
  let wasActive = loop !== undefined;
  if (presenceStore) {
    const before = await presenceStore.read();
    wasActive = wasActive || presenceFor(before, cameraId).patrol.active;
    await presenceStore.update((file) => {
      const state = presenceFor(file, cameraId);
      if (!state.patrol.active) return file;
      state.patrol = { ...state.patrol, active: false, startedAt: null, autonomous: false };
      return { ...file, cameras: { ...file.cameras, [cameraId]: state } };
    });
  }
  if (wasActive) {
    const camera = await loadCamera(cameraId);
    if (camera) await drivePtz(camera, 0, 0, true);
  }
}

/* ------------------------------------------------------------------ */
/* Follow loop                                                         */
/* ------------------------------------------------------------------ */

const followLoops = new Map<string, { timer: NodeJS.Timeout; busy: boolean }>();

function brainBaseUrl(): string {
  const raw = process.env["AUGIE_BRAIN_URL"]?.trim() || process.env["OLLAMA_URL"]?.trim() || "http://localhost:11434";
  return raw.replace(/\/+$/, "").replace(/\/api\/chat$/, "").replace(/\/api\/generate$/, "");
}

/**
 * The one analyzer road for strict yes/no vision questions —
 * shared with Sector Watch (sectorWatchRuntime.server.ts) so
 * every watcher in the house asks the same brain the same way:
 * the local vision model, a reply that must begin with yes or
 * no, and null for anything else (no verdict, never a guess).
 */
export async function askVisionYesNo(imagesBase64: string[], prompt: string): Promise<boolean | null> {
  try {
    const base = brainBaseUrl();
    const tagsRes = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(8000) });
    if (!tagsRes.ok) return null;
    const tags = (await tagsRes.json()) as { models?: { name?: string }[] };
    const installed = (tags.models ?? []).map((m) => m.name).filter((n): n is string => Boolean(n));
    const model =
      installed.find((n) => n === "llava:7b") ??
      installed.find((n) => /(llava|vision|moondream|bakllava|minicpm-v|gemma3|qwen[0-9.]*vl)/i.test(n));
    if (!model) return null;
    const res = await fetch(`${base}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({ model, prompt, images: imagesBase64, stream: false, options: { num_predict: 24 } }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { response?: string };
    return parseStrictYesNo(data.response ?? "");
  } catch {
    return null;
  }
}

/**
 * The analyzer's free-text answer — the same local vision
 * model, asked for words instead of a verdict (a plate reading,
 * a one-line description). Null when the model does not answer:
 * callers label whatever it returns a DRAFT READING and keep
 * the still as the evidence; the words are an index, never the
 * record of truth.
 */
export async function askVisionText(
  imagesBase64: string[],
  prompt: string,
): Promise<string | null> {
  try {
    const base = brainBaseUrl();
    const tagsRes = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(8000) });
    if (!tagsRes.ok) return null;
    const tags = (await tagsRes.json()) as { models?: { name?: string }[] };
    const installed = (tags.models ?? []).map((m) => m.name).filter((n): n is string => Boolean(n));
    const model =
      installed.find((n) => n === "llava:7b") ??
      installed.find((n) => /(llava|vision|moondream|bakllava|minicpm-v|gemma3|qwen[0-9.]*vl)/i.test(n));
    if (!model) return null;
    const res = await fetch(`${base}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({ model, prompt, images: imagesBase64, stream: false, options: { num_predict: 80 } }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { response?: string };
    const text = (data.response ?? "").trim();
    return text ? text : null;
  } catch {
    return null;
  }
}

export function ensureFollowLoop(cameraId: string): void {
  if (followLoops.has(cameraId)) return;
  const loop = { timer: null as unknown as NodeJS.Timeout, busy: false };
  let prevGray: Uint8Array | null = null;
  let lastPersonCheck = 0;
  const endLoop = () => {
    clearInterval(loop.timer);
    followLoops.delete(cameraId);
  };
  const tick = async () => {
    if (loop.busy) return;
    loop.busy = true;
    try {
      const presenceStore = await getCameraPresenceStore();
      const cameraStore = await getCameraStore();
      if (!presenceStore || !cameraStore) return endLoop();
      const file = await presenceStore.read();
      const state = presenceFor(file, cameraId);
      if (!state.follow.active) return endLoop();
      if (state.dark.active) {
        // THE DARK: the follow never steers toward him while
        // dark stands — it stands itself down, once.
        await stopFollow(cameraId, "the dark ended it — the camera does not follow him while dark");
        return;
      }
      const camera = await cameraStore.get(cameraId);
      if (!camera || !cameraCanControl(camera)) return endLoop();
      if (await allStopInForce()) {
        await stopFollow(cameraId, "the ALL-STOP ended it");
        return;
      }
      const lens = ptzLens(camera);
      if (!lens) return endLoop();
      const { grabGrayFrame, grabSnapshot } = await import("./cameras/cameraBridge.server");
      const gray = await grabGrayFrame(camera, lens, 96, 54, 10_000);
      if (!gray) return;
      if (prevGray) {
        const centroid = motionCentroidIn(prevGray, gray, 96, 54);
        if (centroid) {
          await presenceStore.update((f) => {
            const s = presenceFor(f, cameraId);
            s.follow = {
              ...s.follow,
              lastCentroid: { x: centroid.x, y: centroid.y },
              basis: s.follow.basis === "person" && Date.now() - (s.follow.lastPersonAt ?? 0) < 30_000 ? "person" : "movement",
            };
            return { ...f, cameras: { ...f.cameras, [cameraId]: s } };
          });
          const velocity = followVelocity(centroid);
          // Steering by picture is only honest where the pulled
          // stream follows the moving lens (the stream probe's
          // measured word). Where it measured false, the follow
          // still watches and reports from the fixed view — it
          // just does not nudge a lens its picture cannot see.
          if (velocity && followMaySteer(state.streamFollowsPtz)) {
            await nudgePtz(camera, velocity.pan, velocity.tilt, 550);
          }
        }
      }
      prevGray = gray;
      // The person question, asked of the analyzer on its strict
      // yes/no — at most every 20 s, and only its YES earns the word.
      if (Date.now() - lastPersonCheck > 20_000) {
        lastPersonCheck = Date.now();
        const frame = await grabSnapshot(camera, lens, 10_000);
        if (frame) {
          const verdict = await askVisionYesNo([frame.toString("base64")], PERSON_CHECK_PROMPT);
          if (verdict === true) {
            await presenceStore.update((f) => {
              const s = presenceFor(f, cameraId);
              s.follow = { ...s.follow, basis: "person", lastPersonAt: Date.now() };
              return { ...f, cameras: { ...f.cameras, [cameraId]: s } };
            });
          }
        }
      }
    } catch {
      // a failed tick re-decides next time; nothing is claimed
    } finally {
      loop.busy = false;
    }
  };
  loop.timer = setInterval(() => void tick(), 2600);
  followLoops.set(cameraId, loop);
  void tick();
}

export async function stopFollow(cameraId: string, _reason: string): Promise<void> {
  const loop = followLoops.get(cameraId);
  if (loop) {
    clearInterval(loop.timer);
    followLoops.delete(cameraId);
  }
  const presenceStore = await getCameraPresenceStore();
  if (presenceStore) {
    await presenceStore.update((file) => {
      const state = presenceFor(file, cameraId);
      if (!state.follow.active) return file;
      state.follow = { ...state.follow, active: false, startedAt: null };
      return { ...file, cameras: { ...file.cameras, [cameraId]: state } };
    });
  }
}

/* ------------------------------------------------------------------ */
/* Recording                                                           */
/* ------------------------------------------------------------------ */

const recordings = new Map<string, { kill: () => void; info: RecordingInfo }>();

export function recordingLive(cameraId: string): boolean {
  return recordings.has(cameraId);
}

async function startRecording(camera: StoredCamera): Promise<ExecResult> {
  if (recordings.has(camera.id)) return { ok: true, note: `${camera.name} is already recording.` };
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, note: "No local presence store on this surface." };
  const lens = ptzLens(camera);
  if (!lens) return { ok: false, note: "This camera has no lens registered to record." };
  const { spawn } = await import("node:child_process");
  const fs = await import("node:fs/promises");
  const dir = `${presenceStore.dataDirectory}/camera-recordings`;
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const slug = camera.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || camera.id;
  const file = `${slug}-${stamp}.mkv`;
  const { rtspUrlFor } = await import("./cameras/cameraBridge.server");
  let child: ReturnType<typeof spawn>;
  try {
    child = spawn("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-rtsp_transport",
      "tcp",
      "-i",
      rtspUrlFor(camera, lens),
      "-map",
      "0",
      "-c",
      "copy",
      "-y",
      `${dir}/${file}`,
    ]);
  } catch {
    return { ok: false, note: "ffmpeg is not available on this machine — recording cannot start." };
  }
  const info: RecordingInfo = {
    id: `rec-${Date.now()}-${camera.id}`,
    cameraId: camera.id,
    cameraName: camera.name,
    file,
    startedAt: Date.now(),
    stoppedAt: null,
    bytes: null,
  };
  recordings.set(camera.id, {
    kill: () => {
      try {
        child.kill("SIGINT");
      } catch {
        // already gone
      }
    },
    info,
  });
  child.on("exit", () => {
    void finalizeRecording(camera.id);
  });
  await presenceStore.update((f) => ({ ...f, recordings: [info, ...f.recordings] }));
  return { ok: true, note: `Recording ${camera.name} — saving on this machine as ${file}.` };
}

async function finalizeRecording(cameraId: string): Promise<void> {
  const live = recordings.get(cameraId);
  if (!live) return;
  recordings.delete(cameraId);
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return;
  let bytes: number | null = null;
  try {
    const fs = await import("node:fs/promises");
    const stat = await fs.stat(`${presenceStore.dataDirectory}/camera-recordings/${live.info.file}`);
    bytes = stat.size;
  } catch {
    bytes = null;
  }
  await presenceStore.update((f) => ({
    ...f,
    recordings: f.recordings.map((r) =>
      r.id === live.info.id ? { ...r, stoppedAt: Date.now(), bytes } : r,
    ),
  }));
}

async function stopRecording(camera: StoredCamera): Promise<ExecResult> {
  const live = recordings.get(camera.id);
  if (!live) return { ok: true, note: `${camera.name} is not recording.` };
  live.kill();
  await finalizeRecording(camera.id);
  return { ok: true, note: `Recording stopped — ${live.info.file} is saved on this machine.` };
}

/* ------------------------------------------------------------------ */
/* Hearing — the camera audio pipeline                                 */
/* ------------------------------------------------------------------ */

interface Listener {
  stop: () => void;
  dir: string;
}

const listeners = new Map<string, Listener>();
const listenerBackoff = new Map<string, number>();

export function hearingLive(cameraId: string): boolean {
  return listeners.has(cameraId);
}

function wavRms(bytes: Buffer): number {
  // 16-bit PCM WAV: find the data chunk, measure RMS. A chunk
  // under the floor is silence — and silence is never transcribed.
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    if (id === "data") {
      const start = offset + 8;
      const end = Math.min(bytes.length, start + size);
      let sum = 0;
      let count = 0;
      for (let i = start; i + 1 < end; i += 2) {
        const v = bytes.readInt16LE(i) / 32768;
        sum += v * v;
        count++;
      }
      return count > 0 ? Math.sqrt(sum / count) : 0;
    }
    offset += 8 + size;
  }
  return 0;
}

/**
 * The camera's current audio level — a 3-second pull measured
 * with the listener's own RMS. Sector Watch's cross-examination
 * consults it as a stress INDICATOR (a measurable input, labeled
 * as one). Null when no level could be measured — the caller
 * records UNAVAILABLE and claims nothing.
 */
export async function measureCameraAudioLevel(
  camera: StoredCamera,
): Promise<{ rms: number } | null> {
  const lens = ptzLens(camera);
  if (!lens) return null;
  const { spawn } = await import("node:child_process");
  const fs = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");
  const { rtspUrlFor } = await import("./cameras/cameraBridge.server");
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), `augie-cam-level-${camera.id}-`));
  const file = path.join(dir, "level.wav");
  try {
    const code = await new Promise<number | null>((resolve) => {
      let child: ReturnType<typeof spawn>;
      try {
        child = spawn("ffmpeg", [
          "-hide_banner",
          "-loglevel",
          "error",
          "-rtsp_transport",
          "tcp",
          "-i",
          rtspUrlFor(camera, lens),
          "-t",
          "3",
          "-vn",
          "-ac",
          "1",
          "-ar",
          "16000",
          "-y",
          file,
        ]);
      } catch {
        resolve(null);
        return;
      }
      const killer = setTimeout(() => {
        try {
          child.kill("SIGKILL");
        } catch {
          // already gone
        }
        resolve(null);
      }, 12_000);
      child.on("error", () => {
        clearTimeout(killer);
        resolve(null);
      });
      child.on("close", (c) => {
        clearTimeout(killer);
        resolve(typeof c === "number" ? c : null);
      });
    });
    if (code !== 0) return null;
    const bytes = await fs.readFile(file);
    if (bytes.length === 0) return null;
    return { rms: wavRms(bytes) };
  } catch {
    return null;
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export async function ensureListener(camera: StoredCamera): Promise<void> {
  if (listeners.has(camera.id)) return;
  const lens = ptzLens(camera);
  if (!lens) return;
  const { spawn } = await import("node:child_process");
  const fs = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), `augie-cam-audio-${camera.id}-`));
  const { rtspUrlFor } = await import("./cameras/cameraBridge.server");
  let child: ReturnType<typeof spawn>;
  try {
    child = spawn("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-rtsp_transport",
      "tcp",
      "-i",
      rtspUrlFor(camera, lens),
      "-vn",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-f",
      "segment",
      "-segment_time",
      "6",
      "-reset_timestamps",
      "1",
      path.join(dir, "chunk-%05d.wav"),
    ]);
  } catch {
    return;
  }
  const seen = new Set<string>();
  let stopped = false;
  const poll = setInterval(() => {
    void (async () => {
      if (stopped) return;
      let names: string[] = [];
      try {
        names = (await fs.readdir(dir)).filter((n) => n.endsWith(".wav")).sort();
      } catch {
        return;
      }
      // The newest file is still being written; work the rest.
      for (const name of names.slice(0, -1)) {
        if (seen.has(name)) continue;
        seen.add(name);
        const filePath = path.join(dir, name);
        try {
          const bytes = await fs.readFile(filePath);
          // The sound pass hears EVERY chunk (quiet ones too —
          // the detector's floor stands on them); the speech
          // pass below keeps its own silence gate.
          await observeCameraSound(camera, bytes);
          await handleAudioChunk(camera, bytes);
        } catch {
          // chunk vanished mid-cleanup — nothing was heard
        } finally {
          await fs.unlink(filePath).catch(() => undefined);
        }
      }
    })();
  }, 3000);
  const stop = () => {
    stopped = true;
    clearInterval(poll);
    try {
      child.kill("SIGKILL");
    } catch {
      // already gone
    }
    listeners.delete(camera.id);
    void fs.rm(dir, { recursive: true, force: true }).catch(() => undefined);
  };
  child.on("exit", () => {
    if (!stopped) {
      // The stream dropped (camera reboot, network). The armed
      // state stands in the store; the window shows the listener
      // as down, and re-arming is one tap — no silent restart loop.
      stop();
    }
  });
  listeners.set(camera.id, { stop, dir });
}

export function stopListener(cameraId: string): void {
  listeners.get(cameraId)?.stop();
}

/* ------------------------------------------------------------------ */
/* MONTU SILENT SENSOR — the camera ear for sounds, not just speech    */
/*                                                                     */
/* Every hearing chunk also walks Sound Watch's measured-features      */
/* road on the core (features → fingerprint → event detector, the      */
/* pure core in soundWatch.ts + silentSensor.ts). A completed sound    */
/* event is matched against the ONE enrolled profile:                  */
/*   · a match is a FIRST hearing — a draft in the watch log;          */
/*   · a second match at the same camera inside the confirm            */
/*     window is the Second Look: the trip is confirmed, logged        */
/*     as an event, cross-examined against what the camera sees,       */
/*     and derived into the Captain's notifications from the log;      */
/*   · no match and no profile yet: a loud, sustained unknown is       */
/*     kept as the CANDIDATE — his test sound, waiting for his         */
/*     word ("that was the siren") before it is called anything.       */
/* Levels are kept as the level AS THAT CAMERA HEARD IT (dBFS, its     */
/* own scale) — never converted into a calibrated dB SPL claim.        */
/* ------------------------------------------------------------------ */

const soundDetectors = new Map<string, SoundEventDetector>();
const silentSensorPending = new Map<string, SilentSensorPending>();

/** The PCM samples inside a 16-bit WAV chunk, or null when unreadable. */
function wavSamples(bytes: Buffer): Float32Array | null {
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    if (id === "data") {
      const start = offset + 8;
      const end = Math.min(bytes.length, start + size);
      const count = Math.floor((end - start) / 2);
      if (count <= 0) return null;
      const out = new Float32Array(count);
      for (let i = 0; i < count; i++) out[i] = bytes.readInt16LE(start + i * 2) / 32768;
      return out;
    }
    offset += 8 + size;
  }
  return null;
}

async function observeCameraSound(camera: StoredCamera, bytes: Buffer): Promise<void> {
  try {
    const samples = wavSamples(bytes);
    if (!samples) return;
    let detector = soundDetectors.get(camera.id);
    if (!detector) {
      detector = new SoundEventDetector();
      soundDetectors.set(camera.id, detector);
    }
    const frames = soundFramesFromSamples(samples, 16000, Date.now());
    for (const frame of frames) {
      const detected = detector.feed(frame);
      if (detected) await handleDetectedCameraSound(camera, detected);
    }
  } catch {
    // the sound pass is a passenger on the hearing road, never its driver
  }
}

async function handleDetectedCameraSound(camera: StoredCamera, sound: DetectedSound): Promise<void> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return;
  const file = await presenceStore.read();
  const state = file.silentSensor;
  const similarity = silentSensorSimilarity(sound.fingerprint, state.profile);
  if (isSilentSensorMatch(similarity)) {
    const now = Date.now();
    const outcome = silentSensorOnMatch({
      pending: silentSensorPending.get(camera.id) ?? null,
      lastTripAt: state.lastTripAt,
      cameraId: camera.id,
      now,
    });
    if (outcome.pending) silentSensorPending.set(camera.id, outcome.pending);
    else silentSensorPending.delete(camera.id);
    if (outcome.outcome === "first-hearing") {
      await writeSilentSensorLog(camera, "draft", silentSensorDraftText(camera.name, sound.peakDb));
    } else if (outcome.outcome === "trip") {
      await presenceStore.update((f) => ({
        ...f,
        silentSensor: { ...f.silentSensor, lastTripAt: now },
      }));
      await raiseSilentSensorTrip(camera, sound);
    }
    return;
  }
  // No match. With no profile enrolled, a loud, sustained
  // unknown is kept as the candidate — the sound his test
  // made, waiting for his naming. It is called nothing yet.
  if (!state.profile && isSilentSensorCandidateSound(sound)) {
    const candidate = candidateFromSound(sound, camera.id, camera.name);
    await presenceStore.update((f) => ({
      ...f,
      silentSensor: { ...f.silentSensor, candidate },
    }));
  }
}

async function writeSilentSensorLog(
  camera: StoredCamera,
  kind: "draft" | "event",
  text: string,
): Promise<void> {
  const sectorStore = await getSectorWatchStore();
  if (!sectorStore) return;
  const sectorFile = await sectorStore.read();
  const zone = sectorConfigFor(sectorFile.settings, camera.id).zone;
  const prefix = kind === "event" ? SILENT_SENSOR_TRIP_ID_PREFIX : SILENT_SENSOR_DRAFT_ID_PREFIX;
  await sectorStore.update((f) => ({
    ...f,
    log: [
      {
        id: `${prefix}${Date.now()}-${camera.id}`,
        at: Date.now(),
        cameraId: camera.id,
        cameraName: camera.name,
        zone,
        kind,
        text,
      },
      ...f.log,
    ],
  }));
}

async function raiseSilentSensorTrip(camera: StoredCamera, sound: DetectedSound): Promise<void> {
  const text = silentSensorTripText(camera.name, sound.peakDb);
  await writeSilentSensorLog(camera, "event", text);
  // Mirror into the core events log as a NOTE (an annotation —
  // the sector record is the source, and the trip's inbox entry
  // derives from the watch log itself, never from this mirror).
  try {
    const { appendAugieEvent } = await import("./eventsLog.server");
    await appendAugieEvent({
      type: "note",
      summary: `${SILENT_SENSOR_NAME}: a back motion sensor tripped — heard by ${camera.name}`,
      detail: text,
    });
  } catch {
    // the sector record itself stands; the events log is a mirror
  }
  // CROSS-EXAMINATION: what does the hearing camera SEE at the
  // moment its ear confirmed the siren? Each tool's reading is
  // recorded labeled and separate, never merged into a certainty.
  try {
    const sectorStore = await getSectorWatchStore();
    if (!sectorStore) return;
    const cross: CrossExamEntry[] = [
      { tool: "sound", reading: silentSensorSoundReading(camera.name, sound.peakDb) },
    ];
    let pictureReading =
      "UNAVAILABLE — no frame could be pulled from the hearing camera at the trip, so nothing about its view is claimed";
    const lens = ptzLens(camera);
    if (lens) {
      const { grabSnapshot } = await import("./cameras/cameraBridge.server");
      const frame = await grabSnapshot(camera, lens, 12_000);
      if (frame) {
        const person = await askVisionYesNo([frame.toString("base64")], PERSON_CHECK_PROMPT);
        pictureReading =
          person === true
            ? "the analyzer's draft reading says a person IS in the hearing camera's view at the trip — a draft reading, checked against the sound, not merged with it"
            : person === false
              ? "the analyzer's draft reading says NO person is in the hearing camera's view at the trip — the siren's zone is the back of the property, which this camera may not see; the hearing stands on the sound"
              : "the analyzer gave no verdict on the hearing camera's view at the trip — nothing about the picture is claimed";
      }
    }
    cross.push({ tool: "picture", reading: pictureReading });
    const sectorFile = await sectorStore.read();
    const zone = sectorConfigFor(sectorFile.settings, camera.id).zone;
    await sectorStore.update((f) => ({
      ...f,
      log: [
        {
          id: `watch-${Date.now()}-${camera.id}-silent-cross`,
          at: Date.now(),
          cameraId: camera.id,
          cameraName: camera.name,
          zone,
          kind: "cross-exam" as const,
          text: crossExamLogText(`the ${SILENT_SENSOR_NAME} trip heard by ${camera.name}`, cross),
        },
        ...f.log,
      ],
    }));
  } catch {
    // cross-examination is a duty, not a dependency — the trip stands
  }
}

async function handleAudioChunk(camera: StoredCamera, bytes: Buffer): Promise<void> {
  if (wavRms(bytes) < 0.012) return; // silence — never transcribed
  if (Date.now() < (listenerBackoff.get(camera.id) ?? 0)) return;
  const { sttServiceUrl } = await import("./transcribe.server");
  let text = "";
  try {
    const res = await fetch(sttServiceUrl(), {
      method: "POST",
      headers: { "Content-Type": "audio/wav" },
      body: new Uint8Array(bytes),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`stt ${res.status}`);
    const data = (await res.json()) as { text?: string };
    text = (data.text ?? "").trim();
  } catch {
    listenerBackoff.set(camera.id, Date.now() + 30_000);
    return;
  }
  if (!text) return;
  const speaker = await verifyChunkVoice(bytes);
  const strengthened = speaker === "captain" ? await strengthenVoiceprint(bytes) : false;
  await handleHeard(camera, text, speaker, strengthened);
}

/* ------------------------------------------------------------------ */
/* Voice distinction — whose voice a heard line carried                */
/* ------------------------------------------------------------------ */

/**
 * Ask the speech service's voiceprint about this chunk. The
 * service answers with a verdict and a number; the NUMBER
 * NEVER CROSSES — only the verdict is read, and it becomes a
 * label by the pure mapping: enrolled + match → the Captain;
 * enrolled + no match → another person; anything else (not
 * enrolled, the service down, a malformed answer) → NO
 * VERDICT, and the line is labeled with nothing.
 */
async function verifyChunkVoice(bytes: Buffer): Promise<SpeakerLabel | null> {
  try {
    const { sttBaseUrl } = await import("./voiceprint.server");
    const res = await fetch(`${sttBaseUrl()}/verify`, {
      method: "POST",
      headers: { "Content-Type": "audio/wav" },
      body: new Uint8Array(bytes),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { enrolled?: unknown; match?: unknown };
    return speakerLabelFromVerdict(data.enrolled === true, typeof data.match === "boolean" ? data.match : null);
  } catch {
    return null;
  }
}

/**
 * Strengthen the Captain's voiceprint with a chunk the
 * pipeline itself just attributed to him at a match — the
 * only samples ever added this way, capped, and only when the
 * service's own bookkeeping says the road is clear (no manual
 * enrollment in progress; room under its sample cap). A failed
 * commit resets the pending sample so nothing of ours is ever
 * left standing in his enrollment, and failure is silent: no
 * strengthening is claimed that the service did not confirm.
 */
async function strengthenVoiceprint(bytes: Buffer): Promise<boolean> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return false;
  try {
    const { sttBaseUrl } = await import("./voiceprint.server");
    const base = sttBaseUrl();
    const statusRes = await fetch(`${base}/voiceprint/status`, {
      signal: AbortSignal.timeout(15_000),
    });
    if (!statusRes.ok) return false;
    const status = (await statusRes.json()) as {
      enrolled?: unknown;
      pending_samples?: unknown;
      samples?: unknown;
      max_samples?: unknown;
    };
    const file = await presenceStore.read();
    const alreadyAdded = file.voiceStrengthening.count;
    const clear = mayStrengthenVoiceprint({
      enrolled: status.enrolled === true,
      pendingSamples: typeof status.pending_samples === "number" ? status.pending_samples : -1,
      samples: typeof status.samples === "number" ? status.samples : null,
      maxSamples: typeof status.max_samples === "number" ? status.max_samples : 0,
      alreadyAdded,
    });
    if (!clear) return false;
    const enrollRes = await fetch(`${base}/enroll`, {
      method: "POST",
      headers: { "Content-Type": "audio/wav" },
      body: new Uint8Array(bytes),
      signal: AbortSignal.timeout(30_000),
    });
    if (!enrollRes.ok) return false;
    const commitRes = await fetch(`${base}/enroll/commit`, {
      method: "POST",
      signal: AbortSignal.timeout(30_000),
    });
    if (!commitRes.ok) {
      await fetch(`${base}/enroll/reset`, { method: "POST", signal: AbortSignal.timeout(15_000) }).catch(
        () => undefined,
      );
      return false;
    }
    await presenceStore.update((f) => ({
      ...f,
      voiceStrengthening: { count: f.voiceStrengthening.count + 1, lastAt: Date.now() },
    }));
    return true;
  } catch {
    return false;
  }
}

async function handleHeard(
  camera: StoredCamera,
  text: string,
  speaker: SpeakerLabel | null,
  voiceStrengthened: boolean,
): Promise<void> {
  const presenceStore = await getCameraPresenceStore();
  const cameraStore = await getCameraStore();
  if (!presenceStore || !cameraStore) return;
  const file = await presenceStore.read();
  const state = presenceFor(file, camera.id);
  const allCameras = await cameraStore.list();
  const nameRefs = allCameras.map((c) => ({ id: c.id, name: c.name }));

  let kind: HearingEvent["kind"] = "speech";
  let acted: string | null = null;
  // Another person's line is written ALREADY ROUTED: the stage
  // feeds unrouted speech to Anubis, and the voice gate says an
  // unmatched voice is a presence-log entry only — never fed
  // onward, never acted on.
  let routed = speaker === "another";

  /* THE ALARM LAW stands in front of everything: the threat
   * pattern toward Khadija, heard in a voice that is not the
   * Captain's, runs the chain. Concerning words (harm with no
   * Khadija reference) are recorded as a draft — never alarmed. */
  const threat = assessHeardThreat(text);
  if (threat.threatTowardKhadija && speaker !== "captain") {
    const ran = await raiseAgamossDanger(
      camera,
      { weaponConfirmed: false, threatTowardKhadija: true },
      `heard words matching the threat pattern toward Khadija (${threat.matched ?? "the pattern"}) in a voice that did not match the Captain's voiceprint`,
    );
    acted = ran
      ? `DANGER FLAG — ${ran}. The words stand in the hearing record and the watch log.`
      : "The threat pattern toward Khadija matched, but the danger chain could not be written — the hearing record stands, and nothing beyond it is claimed.";
  } else if (threat.concerning && speaker !== "captain") {
    await writeAgamossConcern(camera, threat.matched ?? "harm words");
  }

  const wake = matchWakePhrase(text, file.agamoss.wakePhrases);
  const constructWake = matchConstructWake(text);
  const cameraWake = matchCameraNameWake(text, camera.name);
  const captain = voiceMayCommand(speaker);

  /* THE VOICE GATE — commands and activation belong to the
   * Captain's matched voice alone. */
  if (!acted && !captain) {
    const commandShaped = state.commands ? parseCameraCommand(text, nameRefs, camera.id) : null;
    if (wake || constructWake || cameraWake) {
      // A wake-shaped line in a voice that is not his still
      // files its picture — UNattributed, on the record only.
      // No session opens, nothing lights, nothing moves: the
      // gate's behavior is unchanged, plus the evidence.
      void captureWakeSnapshot(camera, speaker, false);
    }
    if (speaker === "another") {
      acted =
        wake || constructWake || cameraWake || commandShaped
          ? "Heard — but the voice did not match the Captain's voiceprint. Logged only: nothing was activated, nothing moved, nothing lit."
          : "Heard and logged. The voice did not match the Captain's, so the line was not forwarded or acted on.";
    } else if (wake || constructWake || cameraWake) {
      acted =
        "Heard a wake phrase, but the voiceprint gave no verdict — no activation. The constructs wake only for the Captain's matched voice.";
    } else if (commandShaped) {
      acted =
        "Heard a camera command, but the voiceprint gave no verdict — commands are accepted only from the Captain's matched voice, so nothing was done.";
    }
    // No verdict + plain speech falls through to the speech
    // handling below, exactly as before — it is not a command.
  }

  /* THE CAPTAIN'S LINE — wake, commands, gesture answers. His
   * word executes at once; it never enters the alarm chain. */
  if (!acted && captain) {
    let sessionNote: string | null = null;
    /* SLEEP AND GOING DARK (owner orders 2026-12-04) stand
     * FIRST in his branch — ahead of the wake, the map, and
     * every command. The matchers are exact-phrase: the word
     * "dark" alone never reaches the dark ("I like dark
     * chocolate" falls through to plain speech below and does
     * nothing), and a voice that is not his never reaches this
     * branch at all — the gate above saw to that. */
    if (state.commands && matchAgamossGoingDark(text)) {
      kind = "command";
      acted = await enterAgamossDark(camera);
    } else if (state.commands && matchAgamossSleep(text)) {
      kind = "command";
      acted = await agamossSleep(camera, state);
    }
    if (!acted && wake && state.commands) {
      kind = "command";
      if (!cameraCanControl(camera)) {
        sessionNote = `Heard your wake at ${camera.name}, Captain — but control is not granted on that camera, so Agamoss did not wake there: no light, no turn, no nod. The Permission Law holds it to observation only.`;
      } else if (await allStopInForce()) {
        sessionNote = `Heard your wake at ${camera.name}, Captain — but the ALL-STOP is in force, so Agamoss did not wake there. ${ALL_STOP_NOTE}`;
      } else {
        sessionNote = await startAgamossSession(camera, state);
      }
      if (isWakeOnlyLine(text, file.agamoss.wakePhrases)) acted = sessionNote;
    }
    /* CAMERA NAME WAKE (owner order 2026-12-04): "Bastet
     * awaken" / "Bastet wake up", spoken at Bastet's own post,
     * wakes HER — the same session an Agamoss wake opens
     * (spotlight as the listening proof, the turn toward the
     * speaker, the YES nod), under the same gates, recorded
     * under her name. Agamoss's own address stands untouched
     * beside it; this door is the camera's. */
    if (!acted && cameraWake && state.commands) {
      kind = "command";
      if (!cameraCanControl(camera)) {
        sessionNote = `Heard your wake at ${camera.name}, Captain — but control is not granted on that camera, so ${cameraWake.cameraName} did not wake there: no light, no turn, no nod. The Permission Law holds it to observation only.`;
      } else if (await allStopInForce()) {
        sessionNote = `Heard your wake at ${camera.name}, Captain — but the ALL-STOP is in force, so ${cameraWake.cameraName} did not wake there. ${ALL_STOP_NOTE}`;
      } else {
        sessionNote = await startAgamossSession(camera, state, cameraWake.cameraName);
      }
      if (isCameraNameWakeOnlyLine(text, camera.name)) acted = sessionNote;
    }
    /* CONSTRUCT WAKES (owner order 2026-11-27): "Montu
     * awaken" and "Anubis awaken" are working addresses now.
     * They do not open an Agamoss session — that door is
     * Agamoss's — they are heard, recorded under the named
     * construct, and answered in the record. No movement and
     * no light are claimed for them: Anubis's hearing at the
     * cameras is the presence pipeline itself, and Montu's
     * post is the security side, not this lens. */
    if (!acted && constructWake) {
      kind = "command";
      acted =
        constructWake.construct === "anubis"
          ? `Heard your wake at ${camera.name}, Captain — Anubis is the one listening at every camera, and he stands awake to you here. The wake is on the record under his name.`
          : `Heard your wake for Montu at ${camera.name}, Captain — it stands recorded on the security record under his name. The cameras keep their watch.`;
      if (sessionNote) acted = `${sessionNote} ${acted}`;
    }
    /* WHILE DARK, NOTHING ATTENDS HIM (owner order
     * 2026-12-04): if the dark stands over this camera and no
     * session just opened (a wake lifts the dark inside
     * startAgamossSession — a live session is the proof it
     * lifted), his lines are heard and recorded, and that is
     * all: no response map, no command, no gesture answer,
     * no turn toward him. The camera keeps its watch on the
     * door until he wakes it. */
    if (!acted && state.dark.active && !agamossSessionLive(camera.id)) {
      kind = "command";
      acted =
        `Agamoss is dark at ${camera.name} — the line stands in the record, and the camera keeps its watch on the door. ` +
        "It does not attend him, follow him, or take commands until he wakes it.";
    }
    /* THE AGAMOSS RESPONSE MAP (owner orders 2026-12-04):
     * one name for the whole fleet — at ANY hearing camera,
     * the mapped phrases are answered by the map BEFORE the
     * general command set is consulted, so a "turn left" is
     * the smooth swing, not the stepped nudge, and head
     * answers are direct commands. The matcher is pure; the
     * gates stand in runCameraResponse, and this branch is
     * reached only on the Captain's matched voice, exactly
     * like every command below. */
    if (!acted && state.commands) {
      const response = matchCameraResponse(
        text,
        camera.name,
        nameRefs.filter((r) => r.id !== camera.id).map((r) => r.name),
      );
      if (response) {
        kind = "command";
        touchAgamossSession(camera.id);
        acted = await runCameraResponse(camera, response);
        if (sessionNote) acted = `${sessionNote} ${acted}`;
      }
    }
    if (!acted) {
      const intent = state.commands ? parseCameraCommand(text, nameRefs, camera.id) : null;
      if (intent) {
        kind = "command";
        touchAgamossSession(camera.id);
        const result = await executeCameraIntent(intent, camera.name);
        acted = result.ok ? result.note : `Refused: ${result.note}`;
        if (sessionNote) acted = `${sessionNote} ${acted}`;
      } else if (agamossSessionLive(camera.id)) {
        touchAgamossSession(camera.id);
        const answer = answerWithGesture(text, await gestureChecks(state));
        if (answer) {
          kind = "command";
          const played = await playGestureAnswer(camera, answer);
          const gestureWords =
            answer.kind === "number"
              ? describeGesture("number", answer.value)
              : describeGesture(answer.kind);
          acted = played
            ? `Agamoss answered with his head: ${gestureWords} — ${answer.reason}.`
            : "Agamoss had an answer standing on a real check, but the camera did not take the gesture — nothing is claimed.";
          if (sessionNote) acted = `${sessionNote} ${acted}`;
        } else if (readsAsQuestion(text)) {
          /* THE BRAIN ANSWERS (owner orders 2026-12-04): one
           * name for the whole fleet — at ANY hearing camera,
           * a question no real check can answer rides to the
           * construct's brain, the brain behind the Agamoss
           * name: local SENTINEL first, the online brains
           * behind it. A clear yes or no comes back as an
           * EASED gesture. No clear answer: neither gesture
           * is made, and the record says exactly that. */
          const brain = await askBrainYesNo(text);
          if (brain.verdict !== null) {
            kind = "command";
            const gestureKind: CameraGestureKind = brain.verdict ? "yes" : "no";
            const played = await playGesture(camera, easedGestureStepsFor(gestureKind));
            acted = played
              ? `${camera.name} answered with her head: ${describeGesture(gestureKind)} — ${brain.source ?? "the brain"} answered ${brain.verdict ? "yes" : "no"} to that question.`
              : `${camera.name} had the brain's answer — ${brain.source ?? "the brain"} said ${brain.verdict ? "yes" : "no"} — but the camera did not take the gesture, so nothing is claimed.`;
          } else {
            acted = `The brain gave no clear yes or no to that question, so ${camera.name} did not move her head — it stands in the record as no clear answer.`;
          }
          if (sessionNote) acted = `${sessionNote} ${acted}`;
        }
      }
    }
    if (!acted && sessionNote) acted = sessionNote;
  }

  if (!acted) {
    if (hearsAnubisName(text)) {
      kind = "name";
      if (captain && state.commands && cameraCanControl(camera) && !(await allStopInForce())) {
        const turn = await executeCameraIntent({ type: "turn-to-speaker", cameraId: camera.id }, camera.name);
        acted = turn.note;
      } else {
        acted = state.follow.lastCentroid
          ? "Heard his name — noted. (Turning is held: the voice was not the Captain's matched voice, commands are off for this camera, control is not granted, or the ALL-STOP stands.)"
          : "Heard his name — noted. This camera has no last-seen position to turn to.";
      }
    } else {
      acted = state.commands
        ? "Speech for Anubis — waiting in the record for the stage to feed it to him."
        : "Heard and logged. Commands are off for this camera, so nothing was acted on or forwarded.";
    }
  }

  if (voiceStrengthened) {
    const fileNow = await presenceStore.read();
    const note = `Voice matched the Captain's voiceprint — this sample strengthened his voice reference (${fileNow.voiceStrengthening.count} of ${VOICE_STRENGTHEN_MAX} pipeline-added samples).`;
    acted = acted ? `${acted} ${note}` : note;
  }

  const event: HearingEvent = {
    id: `hear-${Date.now()}-${camera.id}`,
    at: Date.now(),
    cameraId: camera.id,
    cameraName: camera.name,
    text,
    kind,
    acted,
    routed,
    speaker,
  };
  await presenceStore.update((f) => ({ ...f, hearing: [event, ...f.hearing] }));

  // Stop mode hears every line too (personal-safety pass): it
  // starts on his declaration or an officer's own words, checks
  // claims against the law base while a stop runs, and ends on
  // his word. Silent on failure — the hearing record stands
  // either way.
  try {
    const stopRuntime = await import("./stopModeRuntime.server");
    await stopRuntime.noteHeardLine({ camera, text, speaker });
  } catch {
    // stop mode is a passenger on the hearing road, never its driver
  }
}

/* ------------------------------------------------------------------ */
/* The presence probe — what doors does THIS unit actually expose      */
/* ------------------------------------------------------------------ */

export interface PresenceProbeResult {
  ok: boolean;
  spotlightNote: string;
  trackingNote: string;
}

/**
 * Ask the unit, through its own ONVIF answers, whether a real
 * spotlight door and a real auto-tracking door exist. The
 * verdicts land in the store; the switches in the window exist
 * only where a door was found. A unit that does not answer gets
 * an honest "did not answer", never a guessed capability.
 */
export async function probePresence(camera: StoredCamera): Promise<PresenceProbeResult> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, spotlightNote: "No local presence store.", trackingNote: "No local presence store." };
  const onvif = await import("./cameras/onvifClient.server");
  const pure = await import("./cameras/cameraPresence");
  const services = await onvif.onvifServices(camera.host, camera.onvifPort, camera.username, camera.password ?? "");
  if (services.state !== "ok") {
    const note =
      services.state === "auth-refused"
        ? "The camera refused the login — the probe could not read its doors."
        : "The camera's ONVIF door did not answer — nothing about its doors is claimed.";
    await presenceStore.update((f) => {
      const s = presenceFor(f, camera.id);
      s.spotlight = { door: null, on: null, probedAt: Date.now(), note };
      s.tracking = { door: null, on: null, probedAt: Date.now(), note };
      return { ...f, cameras: { ...f.cameras, [camera.id]: s } };
    });
    return { ok: false, spotlightNote: note, trackingNote: note };
  }
  const byNs = (frag: string) => services.value.find((s) => s.namespace.includes(frag))?.xaddr ?? null;
  const mediaUrl = byNs("/media/");
  const ptzUrl = byNs("/ptz/");
  const imagingUrl = byNs("/imaging/");
  const analyticsUrl = byNs("/analytics/");

  // Spotlight: an advertised PTZ auxiliary lamp command is the
  // most direct door; an imaging field named for the white light
  // is the other. IR fields are reported, never wired.
  let spotlight = { door: null as string | null, note: "No imaging service and no PTZ service answered — no spotlight door can be read." };
  if (imagingUrl && mediaUrl) {
    const sources = await onvif.onvifVideoSources(mediaUrl, camera.username, camera.password ?? "");
    if (sources.state === "ok" && sources.value[0]) {
      const settings = await onvif.onvifImagingSettings(imagingUrl, camera.username, camera.password ?? "", sources.value[0]);
      if (settings.state === "ok") {
        spotlight = pure.spotlightDoorFromImaging(pure.imagingFieldNames(settings.value));
      }
    }
  }
  if (ptzUrl) {
    const caps = await onvif.onvifPtzCapabilities(ptzUrl, camera.username, camera.password ?? "");
    if (caps.state === "ok") {
      const aux = pure.spotlightDoorFromAux(pure.auxiliaryCommands(caps.value));
      if (aux) spotlight = aux;
    }
  }

  // Unit auto-tracking: an analytics configuration that speaks
  // of tracking and carries an enable item Augie can flip.
  let tracking = { door: null as string | null, note: "No analytics service answered — no tracking door can be read.", on: null as boolean | null };
  if (analyticsUrl && mediaUrl) {
    const profiles = await onvif.onvifProfilesXml(mediaUrl, camera.username, camera.password ?? "");
    const token = profiles.state === "ok" ? pure.analyticsConfigTokenFromProfiles(profiles.value) : null;
    if (token) {
      const config = await onvif.onvifAnalyticsConfiguration(analyticsUrl, camera.username, camera.password ?? "", token);
      if (config.state === "ok") {
        const verdict = pure.trackingDoorFromAnalytics(config.value);
        let on: boolean | null = null;
        if (verdict.door) {
          const itemName = verdict.door.split(":")[2];
          if (itemName) on = pure.analyticsItemValue(config.value, itemName);
        }
        tracking = { door: verdict.door, note: verdict.note, on };
      } else {
        tracking = { door: null, note: "The unit names an analytics configuration but it did not answer — no tracking door is claimed.", on: null };
      }
    } else {
      tracking = { door: null, note: "No ONVIF auto-tracking door: the unit's profiles carry no video-analytics configuration. Following runs on the core instead (see Follow).", on: null };
    }
  }

  await presenceStore.update((f) => {
    const s = presenceFor(f, camera.id);
    s.spotlight = {
      door: spotlight.door,
      on: spotlight.door ? s.spotlight.on : null,
      probedAt: Date.now(),
      note: spotlight.note,
    };
    s.tracking = {
      door: tracking.door,
      on: tracking.door ? tracking.on : null,
      probedAt: Date.now(),
      note: tracking.note,
    };
    return { ...f, cameras: { ...f.cameras, [camera.id]: s } };
  });
  return { ok: true, spotlightNote: spotlight.note, trackingNote: tracking.note };
}

/**
 * THE STREAM PROBE — measure, per camera, whether the stream
 * the core pulls swings when the moving lens is panned. The
 * brief's first word ("frames never follow PTZ") was disproven
 * live on the Bedroom unit (2026-11-26 ~09:09 CST: an ONVIF pan
 * swung the pulled frame, door view → wall view, then back),
 * while the Command unit's pulled stream never changed across
 * three moves — so this is a MEASURED property, never a
 * hard-coded one. The probe takes a frame, commands a solid
 * pan, takes another frame, and records how much of the picture
 * changed (the evidence travels with the verdict). The head is
 * then panned back toward where it started. It MOVES the camera,
 * so it stands behind the same gates as every send: control
 * granted + the ALL-STOP.
 */
export async function probeStreamFollow(camera: StoredCamera): Promise<ExecResult> {
  if (!cameraCanControl(camera)) {
    return { ok: false, note: "The stream probe moves the camera, and control is not granted on this camera." };
  }
  if (await allStopInForce()) {
    return { ok: false, note: "The ALL-STOP is in force — the stream probe is held like every other action." };
  }
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, note: "No local presence store — the stream probe cannot record its measurement." };
  const lens = ptzLens(camera);
  if (!lens) return { ok: false, note: "This camera has no movable lens — there is no stream-follow question to measure." };
  const { grabGrayFrame } = await import("./cameras/cameraBridge.server");
  const before = await grabGrayFrame(camera, lens, 96, 54, 10_000);
  if (!before) return { ok: false, note: "No frame came back before the test pan — nothing is claimed about this stream." };
  const moved = await nudgePtz(camera, 0.8, 0, 1_200);
  if (!moved) return { ok: false, note: "The test pan did not run — the camera did not take the move." };
  await new Promise((r) => setTimeout(r, 500));
  const after = await grabGrayFrame(camera, lens, 96, 54, 10_000);
  // Return the head toward where the probe found it.
  await nudgePtz(camera, -0.8, 0, 1_200);
  const centroid = after ? motionCentroidIn(before, after, 96, 54, 28, 0) : null;
  const coverage = after ? (centroid ? centroid.coverage : 0) : null;
  const follows = streamFollowsPtzFromCoverage(coverage);
  const note = streamProbeNote(coverage);
  await presenceStore.update((f) => {
    const s = presenceFor(f, camera.id);
    s.streamFollowsPtz = follows;
    s.streamProbedAt = Date.now();
    s.streamNote = note;
    return { ...f, cameras: { ...f.cameras, [camera.id]: s } };
  });
  return { ok: follows !== null, note };
}

/** Re-arm whatever the store says should be running (after a
 *  server restart the loops and listeners are gone; the armed
 *  states in the store are the truth to rebuild from). */
export async function reconcilePresence(): Promise<void> {
  const presenceStore = await getCameraPresenceStore();
  const cameraStore = await getCameraStore();
  if (!presenceStore || !cameraStore) return;
  const file = await presenceStore.read();
  /* AUTONOMY (owner order 2026-11-27 — autonomous until
   * further notice): while autonomy stands on, a watched
   * camera that can be controlled carries its own patrol —
   * the reconcile arms it from the record like every other
   * armed state, so a restart, a re-detection, or a surface
   * refresh brings the autonomous watch back up on its own.
   * The ALL-STOP and the Permission Law stand in front of it
   * exactly as they stand in front of every send. */
  const sectorStore = await getSectorWatchStore();
  const sectorFile = sectorStore ? await sectorStore.read() : null;
  const autonomyOn = sectorFile?.settings.autonomy.enabled === true;
  const stopAll = autonomyOn ? await allStopInForce() : false;
  for (const camera of await cameraStore.list()) {
    const state = presenceFor(file, camera.id);
    if (state.hearing) await ensureListener(camera);
    if (state.patrol.active) ensurePatrolLoop(camera.id);
    if (state.follow.active && !state.dark.active) ensureFollowLoop(camera.id);
    if (
      autonomyOn &&
      !stopAll &&
      !state.patrol.active &&
      !state.follow.active &&
      sectorFile &&
      sectorConfigFor(sectorFile.settings, camera.id).watch &&
      cameraCanControl(camera) &&
      ptzLens(camera)
    ) {
      await presenceStore.update((f) => {
        const s = presenceFor(f, camera.id);
        if (s.patrol.active) return f;
        s.patrol = { ...s.patrol, active: true, startedAt: Date.now(), autonomous: true };
        return { ...f, cameras: { ...f.cameras, [camera.id]: s } };
      });
      ensurePatrolLoop(camera.id);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Creator enrollment + recognition check                              */
/* ------------------------------------------------------------------ */

export async function enrollCreator(camera: StoredCamera): Promise<ExecResult & { frames?: number }> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { ok: false, note: "No local presence store on this surface." };
  const lens = ptzLens(camera);
  if (!lens) return { ok: false, note: "This camera has no lens registered." };
  const { grabSnapshot } = await import("./cameras/cameraBridge.server");
  const fs = await import("node:fs/promises");
  const dir = `${presenceStore.dataDirectory}/creator-faces`;
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  // Clear any previous enrollment frames — one enrollment, his latest.
  const previous = (await presenceStore.read()).enrollment;
  if (previous) {
    for (const f of previous.frames) {
      await fs.unlink(`${dir}/${f}`).catch(() => undefined);
    }
  }
  const frames: string[] = [];
  for (let i = 0; i < 3; i++) {
    const frame = await grabSnapshot(camera, lens, 10_000);
    if (frame) {
      const name = `creator-${camera.id}-${Date.now()}-${i}.jpg`;
      await fs.writeFile(`${dir}/${name}`, frame, { mode: 0o600 });
      frames.push(name);
    }
    if (i < 2) await new Promise((r) => setTimeout(r, 800));
  }
  if (frames.length === 0) {
    return { ok: false, note: "No frame came back from that camera — nothing was enrolled. Stand where it can see you and try again." };
  }
  await presenceStore.update((f) => ({
    ...f,
    enrollment: { cameraId: camera.id, cameraName: camera.name, frames, at: Date.now() },
  }));
  return {
    ok: true,
    frames: frames.length,
    note: `Enrolled — ${frames.length} reference frame${frames.length === 1 ? "" : "s"} from ${camera.name}, stored only on this machine.`,
  };
}

export type CreatorCheckResult =
  | { state: "match" | "no-match"; note: string }
  | { state: "no-verdict" | "unavailable" | "not-enrolled"; note: string };

export async function checkCreator(camera: StoredCamera): Promise<CreatorCheckResult> {
  const presenceStore = await getCameraPresenceStore();
  if (!presenceStore) return { state: "unavailable", note: "No local presence store on this surface." };
  const file = await presenceStore.read();
  const enrollment = file.enrollment;
  if (!enrollment || enrollment.frames.length === 0) {
    return { state: "not-enrolled", note: "No creator enrollment yet — enroll his face from a camera first." };
  }
  const lens = ptzLens(camera);
  if (!lens) return { state: "unavailable", note: "This camera has no lens registered." };
  const { grabSnapshot } = await import("./cameras/cameraBridge.server");
  const fs = await import("node:fs/promises");
  const current = await grabSnapshot(camera, lens, 10_000);
  if (!current) return { state: "unavailable", note: "No frame came back from that camera — no check was made." };
  let reference: Buffer;
  try {
    reference = await fs.readFile(`${presenceStore.dataDirectory}/creator-faces/${enrollment.frames[0]}`);
  } catch {
    return { state: "unavailable", note: "The enrollment frames are missing from the core — enroll again." };
  }
  const verdict = await askVisionYesNo(
    [reference.toString("base64"), current.toString("base64")],
    SAME_PERSON_PROMPT,
  );
  if (verdict === null) {
    return {
      state: "no-verdict",
      note: "The analyzer gave no clean yes or no — no match is claimed. Its word here is a draft either way, never proof of identity.",
    };
  }
  return verdict
    ? {
        state: "match",
        note: "The analyzer's draft reading says this is the Captain. That is a hint from a model that can be wrong — reported as a match, never as certainty.",
      }
    : {
        state: "no-match",
        note: "The analyzer's draft reading says this is not the enrolled face. It can be wrong — reported as a reading, never as certainty.",
      };
}
