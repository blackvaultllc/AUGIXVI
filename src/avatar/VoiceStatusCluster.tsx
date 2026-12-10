/**
 * THE VOICE STATUS CLUSTER (owner order, voice call 2026-12-09):
 * "when I hit the voice to chat or even when I hit the voice to
 * record I need to see some type of indicator that is actually
 * recording or not. I don't see anything... where's the
 * indicators at? What lets me know that oh she hears me or she
 * doesn't." The analytics he asked for, in the TOP-LEFT corner
 * (the options cluster keeps the top-right, untouched):
 *
 *  - THE EAR MARK — LISTENING, lit, while her ear is truly open
 *    and recording; STARTING / SENDING while the ear turns or
 *    his captured words are on their way; EAR FAILED with the
 *    reason in plain words when the ear fails; EAR OFF, dark,
 *    when the mic is off. Derived from the ear's own snapshot
 *    (voiceHearing.deriveEarMark) — never a pretend live state.
 *  - THE LEVEL METER — segments lit by the ear's MEASURED
 *    microphone level (EarSource.subscribeLevel — the local
 *    ear's analyser on the very stream its recorder uses; the
 *    same feed the Status panel's graph reads). He speaks, the
 *    meter lands; silence, it sits flat. No idle animation, no
 *    canned motion: a measured 0 lights nothing. (The device
 *    ear — the browser's own recognition, on surfaces where
 *    the home service does not live — exposes no level to any
 *    page; there the meter honestly rests and the heard-words
 *    line below carries the proof, exactly as that ear's own
 *    law states.)
 *  - HER VOICE MARK — SPEAKING, lit, while she is speaking her
 *    reply (the same speaking state her seat's glow reads);
 *    QUIET, dark, when she is not.
 *  - THE HEARD WORDS — while he records, the words the ear has
 *    heard so far stand in the readout line, growing as he
 *    speaks (the stage's heardLive, the same words her bar
 *    field carries). No standing placeholder: when there is
 *    nothing heard and nothing failed, the line does not
 *    render at all.
 *  - THE READOUT ROWS (fourth voice pass, owner field report
 *    2026-12-09 ~23:08 CST — "the voice doesn't sound good.
 *    It sounds too robotic. And the lips don't move still."):
 *    after three passes reasoned about his phone from the
 *    code, two small rows now carry the DEVICE FACTS back to
 *    him. VOICE PICK — the voice the engine actually offered
 *    and the pick the last line rode (name + quality tier
 *    from speechVoice's pick record; "engine default · N
 *    offered" when the line rode the default, the honest
 *    shape of an empty list or the verified-start retry).
 *    FACE — the presence kind the seat's face is standing in
 *    right now, read from the seat element's own
 *    data-presence on the same 250ms beat, so a stuck or
 *    looping face is named in words beside the face itself.
 *    Both rows render only when their fact exists (no pick
 *    yet, no face on the page — no row). Removal: delete the
 *    two rows, the poll below, and speechVoice's pick record.
 *
 * HIDE / SHOW AT HIS WORD: a small key on the cluster hides
 * it; a small ear key stands in the corner to bring it back;
 * and a switch in her three-lines menu carries the same
 * choice. The stage owns the standing state and persists it
 * on this device. Small, quiet, gold on black, in the house
 * style — nothing over her, nothing that moves the stage.
 */
import { useEffect, useState } from "react";
import { Ear, EyeOff } from "lucide-react";
import type { HearingSnapshot } from "./localEar";
import { deriveEarMark, levelSegments, LEVEL_SEGMENTS } from "./voiceHearing";
import {
  speechVoiceTierWord,
  voiceRouteRecord,
  type VoiceRouteRecord,
} from "./speechVoice";
import type { EarSource } from "./VoiceIndicator";

const IDLE_SNAPSHOT: HearingSnapshot = { state: "idle", supported: true, lastError: null };

export function VoiceStatusCluster({
  ear,
  speaking,
  heardLive,
  soundWaiting = false,
  conversing = false,
  visible,
  onToggleVisible,
}: {
  /** The stage's ear (or anything shaped like it) — the same
   *  source the Status panel's voice indicator reads. */
  ear: EarSource | null;
  /** She is speaking her reply — the seat's own speaking state. */
  speaking: boolean;
  /** His words as the ear has heard them so far in this phrase. */
  heardLive: string;
  /** CONVERSATION MODE STANDS (owner order 2026-12-09): the
   *  hands-free talk mode is on — the ear opens and reopens
   *  on its own between turns. One quiet row names the mode
   *  beside the ear's own marks; the marks themselves keep
   *  their standing law (the ear's real state, her speaking
   *  state) — the mode row never paints a state of its own.
   *  Absent (a bare render), the cluster stands as before. */
  conversing?: boolean;
  /** A line stands HELD in the voice provider's gesture gate
   *  (owner order 2026-12-09): she has something to say and
   *  the browser will not let her say it until he first
   *  touches the page. The voice mark reads SOUND WAITING
   *  while a line stands held — the locked state, visible
   *  quietly, never a silent swallow. */
  soundWaiting?: boolean;
  /** His standing choice: the cluster stands or stands down. */
  visible: boolean;
  /** His hide/show hand — the corner key, the corner ear key,
   *  and the menu switch all drive the one stage state. */
  onToggleVisible: () => void;
}) {
  const [snapshot, setSnapshot] = useState<HearingSnapshot>(() =>
    ear ? ear.hearingSnapshot() : IDLE_SNAPSHOT,
  );
  const [level, setLevel] = useState(0);

  // The ear's real state, read on a beat (the Status panel's
  // indicator polls the same way) — the mark can only ever
  // show what the ear itself reports.
  useEffect(() => {
    if (!ear) {
      setSnapshot(IDLE_SNAPSHOT);
      return;
    }
    const read = () => setSnapshot(ear.hearingSnapshot());
    read();
    const timer = window.setInterval(read, 250);
    return () => window.clearInterval(timer);
  }, [ear]);

  // The measured level feed: the ear emits its real microphone
  // level while it listens and a true 0 when the mic closes,
  // so the meter settles flat on the truth.
  useEffect(() => {
    if (!ear) {
      setLevel(0);
      return;
    }
    return ear.subscribeLevel((next) => setLevel(next));
  }, [ear]);

  // THE READOUT FACTS (fourth voice pass): the last voice pick
  // and the seat face's standing kind, read on the same 250ms
  // beat as the ear mark. The face is read from the seat
  // element itself — the medallion's own .augie-presence first
  // (the stage carries other faces), any .augie-presence as
  // the fallback. No face on the page, no row.
  const [route, setRoute] = useState<VoiceRouteRecord | null>(() =>
    voiceRouteRecord(),
  );
  const [faceKind, setFaceKind] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      setRoute(voiceRouteRecord());
      if (typeof document === "undefined") return;
      const face =
        document.querySelector(".osiris-seat-medallion .augie-presence") ??
        document.querySelector(".augie-presence");
      setFaceKind(face?.getAttribute("data-presence") ?? null);
    };
    read();
    const timer = window.setInterval(read, 250);
    return () => window.clearInterval(timer);
  }, []);

  if (!visible) {
    return (
      <button
        type="button"
        className="voice-cluster__show"
        onClick={onToggleVisible}
        aria-label="Show the voice indicators — her ear, the level, her voice"
        title="Voice indicators — show"
      >
        <Ear aria-hidden="true" size={16} />
      </button>
    );
  }

  const mark = deriveEarMark(snapshot);
  const recording = snapshot.state === "listening" || snapshot.state === "starting";
  const lit = levelSegments(level);
  // THE READOUT LINE: his heard words while he records (and
  // while they are on their way), the ear's failure in its own
  // words when it failed — and nothing at all otherwise. No
  // standing placeholder stands in this cluster, ever.
  const readout =
    mark.tone === "failed"
      ? (snapshot.lastError ?? "The microphone stopped with an error.")
      : (recording || snapshot.state === "transcribing") && heardLive
        ? heardLive
        : null;

  return (
    <div
      className="voice-cluster"
      role="status"
      aria-label={
        mark.tone === "live"
          ? "Voice indicators: she is listening"
          : mark.tone === "failed"
            ? `Voice indicators: the ear failed${snapshot.lastError ? `: ${snapshot.lastError}` : ""}`
            : "Voice indicators: the ear is off"
      }
    >
      <div className="voice-cluster__rows">
        <div className={`voice-cluster__row voice-cluster__ear is-${mark.tone}`}>
          <span className="voice-cluster__dot" aria-hidden="true" />
          <span className="voice-cluster__label">Ear</span>
          <span className="voice-cluster__word">{mark.word}</span>
        </div>
        <div
          className="voice-cluster__meter"
          role="meter"
          aria-label="Microphone level — measured from her ear"
          aria-valuemin={0}
          aria-valuemax={LEVEL_SEGMENTS}
          aria-valuenow={lit}
        >
          {Array.from({ length: LEVEL_SEGMENTS }, (_, i) => (
            <span
              key={i}
              className={`voice-cluster__seg${i < lit ? " is-lit" : ""}`}
              aria-hidden="true"
            />
          ))}
        </div>
        <div
          className={`voice-cluster__row voice-cluster__voice${
            speaking ? " is-live" : soundWaiting ? " is-warm" : " is-off"
          }`}
        >
          <span className="voice-cluster__dot" aria-hidden="true" />
          <span className="voice-cluster__label">Her voice</span>
          <span className="voice-cluster__word">
            {speaking ? "SPEAKING" : soundWaiting ? "SOUND WAITING" : "QUIET"}
          </span>
        </div>
        {route && (
          <div
            className={`voice-cluster__row voice-cluster__voicepick${
              route.kind === "say" || route.name ? " is-live" : " is-off"
            }`}
          >
            <span className="voice-cluster__dot" aria-hidden="true" />
            <span className="voice-cluster__label">Voice pick</span>
            <span
              className="voice-cluster__word"
              title={
                route.kind === "say"
                  ? `The line was served by /api/say in the neural voice ${route.voice}`
                  : route.name
                    ? `Picked from ${route.offered} voices the engine offered`
                    : `The engine offered ${route.offered} voices; the line rode its default`
              }
            >
              {route.kind === "say"
                ? `Say road · ${route.label} (neural)`
                : route.name
                  ? `Phone engine · ${route.name} · ${speechVoiceTierWord(route.tier ?? 1)}`
                  : `engine default · ${route.offered} offered`}
            </span>
          </div>
        )}
        {faceKind && (
          <div className="voice-cluster__row voice-cluster__face">
            <span className="voice-cluster__dot" aria-hidden="true" />
            <span className="voice-cluster__label">Face</span>
            <span className="voice-cluster__word">{faceKind.toUpperCase()}</span>
          </div>
        )}
        {conversing && (
          <div className="voice-cluster__row voice-cluster__talk is-live">
            <span className="voice-cluster__dot" aria-hidden="true" />
            <span className="voice-cluster__label">Talk</span>
            <span className="voice-cluster__word">CONVERSING</span>
          </div>
        )}
        {readout && (
          <p className={`voice-cluster__readout${mark.tone === "failed" ? " is-failed" : ""}`}>
            {readout}
          </p>
        )}
      </div>
      <button
        type="button"
        className="voice-cluster__hide"
        onClick={onToggleVisible}
        aria-label="Hide the voice indicators"
        title="Hide the voice indicators"
      >
        <EyeOff aria-hidden="true" size={13} />
      </button>
    </div>
  );
}
