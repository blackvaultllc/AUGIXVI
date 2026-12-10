import { useCallback, useEffect, useRef, useState } from "react";
import type { AvatarState } from "./AvatarBridge";
import { MILESTONE_FLASH_MS, presenceKindFor, type AugiePresenceKind } from "./presenceState";
import { holdRainPriority } from "./rainPriority";
import { SandboxRain } from "./SandboxRain";

/**
 * MA'AT IN THE SEAT (owner order, voice call 2026-12-08 — the
 * live swap, on the approved proof of the Ma'at Exact Avatar —
 * Stage Sandbox): Ma'at takes the medallion seat in the same
 * value Osiris held it. Her figure is HER OWN — carried as her
 * own prepared motion clips (the animated WebPs in
 * public/maat-presence).
 *
 * THE WAVE LOOK IS HER ONE LOOK IN HIS SEAT (owner ruling
 * 2026-12-08, after judging the unified set in the Ma'at
 * Animation Lab — "the wave look becomes her one look... get
 * the one that I just chose, with all the animation, put into
 * my new main UI"): every seat state in HIS seat is the wave
 * woman now — the realistic figure from the wave clip he
 * approved, generated from the one canonical still of her
 * (frame 0 of the wave generation) through the same
 * image-to-video road the lab used, frame-checked by eye.
 * No old-figure asset remains in his seat: waking, idle,
 * working, making, milestone, and the poster are all hers in
 * the wave look. Her slight skin-tone drift between clips is
 * his standing word on it: "if that is her will, let it be."
 *
 * THE FIRST FIGURE IS KHADIJA'S (his ruling, the same day):
 * the earlier figure — the one he calls the kid version —
 * stays on his daughter's side, where it matches her
 * aesthetic. Her set is preserved byte-for-byte in
 * public/maat-presence-first, and her seat renders this same
 * component with figure="first": her figure, her clips, her
 * poster, unchanged. The wave look never crosses to her side.
 *
 * THE STATE MAPPING IS THE SANDBOX'S, exactly as approved:
 * - ON OPEN she WAKES: the waking clip plays once (~5s), then
 *   she settles to the idle loop. A working state reached
 *   during the wake stands in her place, as a pressed control
 *   did in the sandbox.
 * - IDLE is her living state, filling the medallion.
 * - WORKING (the brain thinking) and WAITING (the ear open
 *   AND his voice coming in — the stenographer; a waiting
 *   with the ear closed settles to the attentive idle, by
 *   his order 2026-12-09: she must not sit typing after
 *   the words are already there)
 *   are her WORKING clip — she wears the gold headphones and
 *   types at the gold laptop in it herself. The headphones
 *   state is her clip, never an overlay.
 *   PLAY AND SETTLE (owner field report 2026-12-09: the
 *   headphones-on gesture "repeats in one unbroken loop over
 *   and over — it never breaks or settles"): in HIS seat the
 *   working state now stands in two parts — working.webp is
 *   the gesture (headphones on, her gaze lowering to the
 *   gold laptop) and plays once when the work begins, then
 *   working-loop.webp carries her settled presence (calm
 *   typing, near-still) for as long as the work lasts. The
 *   gesture never loops. Her daughter's figure keeps the
 *   single working clip, exactly as it was.
 *   THE WORKING FACE (owner screenshot 2026-12-08, his
 *   ruling "did you fix this"): the first wave working clip
 *   drifted young under its downward gaze — a different,
 *   younger face than the wave woman of the canonical still.
 *   It was remade from that still until her face held under
 *   the lowered gaze (three takes; the photoreal take and
 *   the still-drifting take were rejected), and every other
 *   seat clip was audited frame by frame against the still:
 *   idle, waking, milestone, making/orb, the actions and the
 *   poster hold her face; only working had drifted.
 * - THE IDLE'S GLANCE — REMOVED (owner field report
 *   2026-12-09: "she keeps looking to the right every three
 *   to five seconds"): the audit found it in the idle itself
 *   — frames 0–33 faced him (a blink at 32), then the gaze
 *   swung to his right and HELD for the rest of the loop, so
 *   every 4.98s pass of the loop carried the look-away (the
 *   iris track moves +1.9px at frame 36 and stays). The idle
 *   is rebuilt from her own forward frames only: 0–31, her
 *   blink at 32, then the same frames returning (31–1) — a
 *   seamless 64-frame loop, gaze on him throughout, one
 *   blink per pass, the frame-diff audit flat (iris wander
 *   0.8px, no excursion; the seam inside her standing
 *   motion). Speaking rides the same idle, so the fix covers
 *   both. A look-away may live in an action, played once on
 *   his tap — never in the loop she stands in. The whole
 *   seat set was also re-encoded lighter the same pass
 *   (q72: the set drops ~42% of its bytes at a measured
 *   1.3–2.6/255 mean frame difference — her face unchanged
 *   to the eye), because decode weight is frame time.
 * - THE GLANCE, SECOND REPORT (owner field report
 *   2026-12-09 ~13:15 CST, twice given — "she tries to
 *   look right and snaps back left, in the idle"): the
 *   rebuilt idle was measured in Chromium itself (28
 *   compositor screenshots across a full loop): the iris
 *   track wanders 0.53px, no excursion, no damaged frame
 *   paints — the idle is clean. The remaining source
 *   stood in the MILESTONE FLASH: its clear timer lived
 *   in the state effect's cleanup, so a fast state
 *   sequence (THINKING → SPEAKING → LISTENING) cancelled
 *   the clear and the milestone face stood indefinitely —
 *   a different, closer framing than the idle's, frozen
 *   on its clip's last frame — and the next state change
 *   snapped her back to the idle's framing: a look away
 *   and a snap back, recurring after answers. The timer
 *   now stands in a ref and the flash always falls
 *   (2.6s). His eye is the final verdict, as ever.
 * - MAKING (carrying out an action) is her making clip — her
 *   hands shaping the golden orb, the making gesture from her
 *   approved action set.
 * - MILESTONE (a thinking cycle just completed) flashes her
 *   milestone clip for the same brief window Osiris's did.
 *   THE GOLD GROUND IS OUT OF IT (owner field report
 *   2026-12-09 ~18:32 CST, watching her live on augi.space:
 *   "I saw a gold box around her for a second. I didn't like
 *   it"): the milestone clip was the one seat clip never
 *   matted — its frames carry a full golden aura GROUND
 *   baked in, so for the flash's 2.6 seconds the disc around
 *   her filled solid gold while every other state stands
 *   figure-only in the rain. The clip is re-matted with the
 *   poster's own figure matte (the same canonical still the
 *   clip was generated from): her figure, her expression,
 *   her motion untouched, the golden ground and its rim cut
 *   away — in the milestone she stands in the rain like
 *   every other state, nothing around her but the rain.
 * - SPEAKING is her idle clip with the seat's speaking glow:
 *   her clips are silent and no lip movement is faked.
 * - STILL (the poster) stands wherever a still is needed.
 *
 * HER ACTIONS (the Animation Lab's judged set): the clips he
 * marked WORKS in the lab — the wave, the thumbs up, the orb
 * play — ride the seat as her performed motions. On open,
 * once she has woken, she greets him with the wave. A tap on
 * her face (the medallion's action signal) asks her for the
 * next one in rotation. An action stands only while she is
 * otherwise idle or speaking — work, making, and the
 * milestone always stand in its place, and when its time is
 * spent she settles back to the idle loop. Nothing unjudged
 * and nothing he marked down is seated here.
 *
 * NO CSS MOTION IS LAID OVER HER (the sandbox's law): no gaze
 * rig, no breath, no aura — every movement on screen is the
 * movement in her own frames. The clip is chosen by the same
 * presenceKindFor signals the stage already tracks, so her
 * face only ever shows what the construct is doing.
 *
 * SHE STANDS IN THE RAIN (owner order 2026-12-08: "get rid of
 * that black circle background she's in and put the matrix
 * behind her so she can match with the whole user
 * interface"): in HIS seat her clips carry true alpha — the
 * black ground they were generated on is matted out of every
 * frame — and the seat's ground is the construct's ONE Matrix
 * (the locked sandbox rain, rendered inside her medallion),
 * so she stands in the same rain the whole interface stands
 * in. No blend trick: where her frame is transparent, the
 * rain is what shows. Khadija's first figure keeps its own
 * ground exactly as it was — the rain stands in his seat only.
 */

export const MAAT_WAKING_MS = 5000;

const MAAT_CLIPS: Record<AugiePresenceKind, { src: string; label: string }> = {
  connecting: { src: "/maat-presence/waking.webp", label: "waking" },
  idle: { src: "/maat-presence/idle.webp", label: "idle" },
  working: { src: "/maat-presence/working.webp", label: "working — headphones on" },
  speaking: { src: "/maat-presence/idle.webp", label: "speaking" },
  making: { src: "/maat-presence/making.webp", label: "making something" },
  waiting: { src: "/maat-presence/working.webp", label: "listening — headphones on" },
  milestone: { src: "/maat-presence/milestone.webp", label: "done — it is weighed, and it stands" },
};

export const MAAT_POSTER = "/maat-presence/poster.png";

/** His seat's settled working presence: once the working
 *  gesture has played, this calm typing loop carries her
 *  for as long as the work lasts (owner field report
 *  2026-12-09 — play and settle, never the gesture looping).
 *  THE SEAM (owner field report 2026-12-09 ~13:05 CST: he
 *  could see the jerk where the loop restarts — the last
 *  frame stood 7.9/255 from the first against a 3.0 mean
 *  step): the loop is rebuilt ping-pong from its own
 *  frames (0–47, then 46–1, 94 frames at the same 83ms),
 *  the road the idle's rebuild proved — the seam step is
 *  now an ordinary internal step (4.8 max, the loop's own
 *  largest), and the loop reads continuous. */
export const MAAT_WORKING_LOOP = {
  src: "/maat-presence/working-loop.webp",
  label: "working — headphones on",
} as const;

/** The working gesture's own length: 23 frames at 12fps. */
export const MAAT_WORKING_INTRO_MS = 1900;

/** HER SEAT STACK (owner field report 2026-12-09 ~08:24 CST:
 *  on his computer he still sees "small little bufferings in
 *  between" her movements). The seat used to carry ONE img
 *  whose src was swapped per state (keyed remount): every
 *  transition paid the new clip's fetch + first-frame decode
 *  while the old figure was already gone — the measured cost
 *  of that swap on a desktop bench: the figure BLANK for
 *  17–50ms on a clip's first showing (idle 44ms, the
 *  working-loop settle 33ms, thumbs-up 50ms) and 11–15ms to
 *  first frame even with every clip warm. His seat now keeps
 *  every clip RESIDENT — all nine mounted from the start,
 *  loading and decoding behind her waking — and a transition
 *  is a visibility flip: measured 0ms blank on every swap,
 *  7–13ms to the new clip's frame, warm or first-run. The
 *  play-once clips (waking, the working gesture, the
 *  milestone flash, the three actions) restart from frame 0
 *  on each activation by remounting that one img cache-hot;
 *  the loops (idle, working-loop, making) are never
 *  restarted, only shown and hidden. Her daughter's figure
 *  keeps the single img exactly as it was. */
export const MAAT_STACK: readonly { id: string; src: string; playOnce: boolean }[] = [
  { id: "waking", src: MAAT_CLIPS.connecting.src, playOnce: true },
  { id: "idle", src: MAAT_CLIPS.idle.src, playOnce: false },
  { id: "working", src: MAAT_CLIPS.working.src, playOnce: true },
  { id: "working-loop", src: MAAT_WORKING_LOOP.src, playOnce: false },
  { id: "making", src: MAAT_CLIPS.making.src, playOnce: false },
  { id: "milestone", src: MAAT_CLIPS.milestone.src, playOnce: true },
  { id: "action-wave", src: "/maat-presence/action-wave.webp", playOnce: true },
  { id: "action-thumbs-up", src: "/maat-presence/action-thumbs-up.webp", playOnce: true },
  { id: "action-orb-play", src: "/maat-presence/action-orb-play.webp", playOnce: true },
];

/** The first figure's set — Khadija's, preserved byte-for-byte
 *  under its own roof when his seat took the wave look. */
const MAAT_FIRST_CLIPS: Record<AugiePresenceKind, { src: string; label: string }> = {
  connecting: { src: "/maat-presence-first/waking.webp", label: "waking" },
  idle: { src: "/maat-presence-first/idle.webp", label: "idle" },
  working: { src: "/maat-presence-first/working.webp", label: "working — headphones on" },
  speaking: { src: "/maat-presence-first/idle.webp", label: "speaking" },
  making: { src: "/maat-presence-first/making.webp", label: "making something" },
  waiting: { src: "/maat-presence-first/working.webp", label: "listening — headphones on" },
  milestone: { src: "/maat-presence-first/milestone.webp", label: "done — it is weighed, and it stands" },
};

export const MAAT_POSTER_FIRST = "/maat-presence-first/poster.png";

/** Her performed actions in HIS seat — exactly the clips that
 *  carry his WORKS verdict in the Animation Lab (read back
 *  2026-12-08: wave, thumbs-up, orb-play; the rest of the set
 *  stands unjudged in the lab and is NOT seated). `ms` is the
 *  clip's own length: when it is spent, she settles to idle. */
export const MAAT_ACTIONS: readonly { id: string; src: string; label: string; ms: number }[] = [
  { id: "wave", src: "/maat-presence/action-wave.webp", label: "waving — a greeting", ms: 8000 },
  { id: "thumbs-up", src: "/maat-presence/action-thumbs-up.webp", label: "thumbs up", ms: 6500 },
  { id: "orb-play", src: "/maat-presence/action-orb-play.webp", label: "playing with the golden orb", ms: 8000 },
];

export function MaatPresence({
  ready,
  avatarState,
  voiceListening,
  acting,
  captioned = true,
  figure = "wave",
  actionSignal = 0,
}: {
  ready: boolean;
  avatarState: AvatarState;
  voiceListening: boolean;
  acting: boolean;
  /** Her name under the face. The seat's medallion carries
   *  her name plate instead and passes captioned={false}. */
  captioned?: boolean;
  /** Which of her figures stands here: the wave look (his
   *  seat, the default) or the first figure (Khadija's seat —
   *  her side only, presentation only). */
  figure?: "wave" | "first";
  /** The medallion's tap counter: each new value asks her for
   *  the next of her actions, in rotation. His seat only —
   *  her actions never ride her daughter's side. */
  actionSignal?: number;
}) {
  const [milestone, setMilestone] = useState(false);
  const previousState = useRef<AvatarState>(avatarState);
  const milestoneTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const was = previousState.current;
    previousState.current = avatarState;
    if (was !== "THINKING" || avatarState === "THINKING") return;
    // A thinking cycle just completed — flash the milestone
    // face, then fall back to whatever she is doing now.
    // THE FLASH MUST ALWAYS END (owner field report
    // 2026-12-09 ~13:15 CST — the glance that persisted):
    // the clear timer stands in a ref, NOT in this effect's
    // cleanup — a state change landing inside the flash
    // window (THINKING → SPEAKING → LISTENING lands in
    // milliseconds when an answer is quick) used to cancel
    // the pending clear and leave the milestone face
    // standing indefinitely, frozen on its clip's last
    // frame in its own closer framing, until some later
    // state change snapped her back to the idle. That stuck
    // face and its snap-back are what his eye caught. Now
    // the flash is armed once and always falls.
    setMilestone(true);
    window.clearTimeout(milestoneTimer.current);
    milestoneTimer.current = window.setTimeout(
      () => setMilestone(false),
      MILESTONE_FLASH_MS,
    );
  }, [avatarState]);

  useEffect(
    () => () => window.clearTimeout(milestoneTimer.current),
    [],
  );

  // ON OPEN SHE WAKES (the sandbox's law): the waking clip
  // plays once, about five seconds, then she settles to idle.
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setAwake(true), MAAT_WAKING_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // HER ACTIONS: one stands at a time, for its own length,
  // then she settles back. The rotation walks her judged set
  // in order — the wave first, as her greeting.
  const [activeAction, setActiveAction] = useState<number | null>(null);
  const nextAction = useRef(0);
  const actionTimer = useRef<number | undefined>(undefined);
  const playNextAction = useCallback(() => {
    if (figure !== "wave") return;
    const idx = nextAction.current % MAAT_ACTIONS.length;
    const action = MAAT_ACTIONS[idx];
    if (!action) return;
    nextAction.current += 1;
    window.clearTimeout(actionTimer.current);
    setActiveAction(idx);
    actionTimer.current = window.setTimeout(() => setActiveAction(null), action.ms);
  }, [figure]);
  useEffect(() => () => window.clearTimeout(actionTimer.current), []);

  // THE GREETING: once she has woken, she waves — the first
  // action in her rotation, offered once on open.
  const greeted = useRef(false);
  useEffect(() => {
    if (!awake || greeted.current) return;
    greeted.current = true;
    playNextAction();
  }, [awake, playNextAction]);

  // HIS TAP ON HER FACE: the medallion bumps the signal, and
  // she performs the next action in her rotation.
  const seenSignal = useRef(actionSignal);
  useEffect(() => {
    if (seenSignal.current === actionSignal) return;
    seenSignal.current = actionSignal;
    playNextAction();
  }, [actionSignal, playNextAction]);

  const clips = figure === "first" ? MAAT_FIRST_CLIPS : MAAT_CLIPS;
  const rawKind = presenceKindFor({
    ready,
    avatarState,
    voiceListening,
    acting,
    milestone,
  });
  // TYPING FOLLOWS HIS VOICE (owner order, voice call
  // 2026-12-09 ~13:05 CST): in HIS seat her typing stands
  // only while he is speaking into the open ear (the
  // stenographer — the ear open, his words coming in) or
  // while she composes (THINKING, which presenceKindFor
  // already reads as working). The bridge's resting state
  // is LISTENING, which the shared mapping reads as
  // waiting — the typing clip — so she sat typing long
  // after the words were already there. Here, in her seat
  // only, a waiting with the ear CLOSED settles to the
  // attentive idle: she faces him, still, until he speaks
  // or she composes. Her daughter's figure keeps the
  // shared mapping exactly as it was.
  const kind =
    figure === "wave" && rawKind === "waiting" && !voiceListening ? "idle" : rawKind;

  // PLAY AND SETTLE (his seat only): when the work begins,
  // the gesture stands for its own length; then she settles
  // into the calm loop until the work ends. Leaving the
  // working kinds re-arms the gesture for the next round.
  const workKind = kind === "working" || kind === "waiting";
  const [workSettled, setWorkSettled] = useState(false);
  const wasWorkKind = useRef(false);
  useEffect(() => {
    if (figure !== "wave") return;
    if (workKind && !wasWorkKind.current) {
      wasWorkKind.current = true;
      setWorkSettled(false);
      const timer = window.setTimeout(
        () => setWorkSettled(true),
        MAAT_WORKING_INTRO_MS,
      );
      return () => window.clearTimeout(timer);
    }
    if (!workKind) wasWorkKind.current = false;
  }, [workKind, figure]);
  // The wake stands unless real work reaches her first
  // (working, making, milestone) — a state change during the
  // wake stands in its place, as in the sandbox.
  const waking =
    !awake && kind !== "working" && kind !== "making" && kind !== "milestone";
  // An action stands only over her rest — idle or speaking.
  // Work, making, and the milestone stand in its place.
  const actionAsset =
    figure === "wave" && activeAction !== null && !waking && (kind === "idle" || kind === "speaking")
      ? (MAAT_ACTIONS[activeAction] ?? null)
      : null;
  // The settled working presence stands in place of the
  // gesture clip once the gesture has played (his seat only;
  // her daughter's figure keeps the single working clip).
  const workAsset =
    figure === "wave" && workKind && !waking && workSettled
      ? MAAT_WORKING_LOOP
      : null;
  // HER PRIORITY OVER THE RAIN (owner order 2026-12-09: her
  // motion "still runs rough" — she must be the fastest
  // moving thing in the system): while she is in real motion
  // — waking, performing an action, the working gesture —
  // she holds the rain's priority, and every rain surface
  // stands at the ladder's loosest step until she rests
  // (rainPriority.ts). His seat only: her daughter's figure
  // never holds it, and her side is untouched.
  const herMotion =
    figure === "wave" &&
    (waking || activeAction !== null || (workKind && !workSettled));
  useEffect(() => {
    if (!herMotion) return undefined;
    return holdRainPriority();
  }, [herMotion]);

  const asset =
    workAsset ?? (waking ? clips.connecting : (actionAsset ?? clips[kind]));
  const presenceName = waking
    ? "waking"
    : actionAsset
      ? `action-${actionAsset.id}`
      : kind;

  // THE STACK'S ACTIVE CLIP (his seat only): speaking rides
  // the idle clip and waiting rides the working clip, exactly
  // as the single img mapped them; the settled working loop
  // stands over both while the work lasts.
  const activeClipId =
    figure !== "wave"
      ? null
      : workAsset
        ? "working-loop"
        : waking
          ? "waking"
          : actionAsset
            ? `action-${actionAsset.id}`
            : kind === "speaking"
              ? "idle"
              : kind === "waiting"
                ? "working"
                : kind === "connecting"
                  ? "waking"
                  : kind;
  // PLAY-ONCE RESTARTS: when a play-once clip becomes the
  // active one (not on first mount — it stands at frame 0
  // already), its epoch turns, remounting that one img
  // cache-hot so the clip starts from its first frame. The
  // flip itself lands in the same render; the restart
  // follows within a frame, and the figure never blanks.
  const [clipEpochs, setClipEpochs] = useState<Record<string, number>>({});
  const lastClipId = useRef<string | null>(null);
  useEffect(() => {
    if (figure !== "wave" || activeClipId === null) return;
    const prev = lastClipId.current;
    lastClipId.current = activeClipId;
    if (prev === null || prev === activeClipId) return;
    const entry = MAAT_STACK.find((c) => c.id === activeClipId);
    if (entry?.playOnce) {
      setClipEpochs((e) => ({ ...e, [activeClipId]: (e[activeClipId] ?? 0) + 1 }));
    }
  }, [activeClipId, figure]);

  return (
    <div className="osiris-presence">
      <div
        className={`augie-presence maat-presence${figure === "wave" ? " maat-presence--in-rain" : ""}`}
        data-presence={presenceName}
        role="img"
        aria-label={`Ma'at — Truth, Balance, Order, ${asset.label}`}
        title={`Ma'at — Truth, Balance, Order, ${asset.label}`}
      >
        {figure === "wave" && <SandboxRain surface="inside" variant="fill" />}
        {figure === "wave" ? (
          MAAT_STACK.map((clip) => (
            <img
              key={`${clip.id}:${clipEpochs[clip.id] ?? 0}`}
              className="augie-presence__video maat-presence__img maat-presence__img--stack"
              src={clip.src}
              alt=""
              draggable={false}
              data-clip={clip.id}
              data-active={clip.id === activeClipId || undefined}
              style={{ visibility: clip.id === activeClipId ? "visible" : "hidden" }}
            />
          ))
        ) : (
          <img
            key={asset.src}
            className="augie-presence__video maat-presence__img"
            src={asset.src}
            alt=""
            draggable={false}
          />
        )}
      </div>
      {captioned && (
        <span className="osiris-presence__caption" aria-hidden="true">
          Ma&apos;at
        </span>
      )}
    </div>
  );
}
