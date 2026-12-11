import { useEffect, useRef, useState } from "react";
import type { AvatarState } from "./AvatarBridge";
import {
  KING_ZERO_STATE_CLIPS,
  KING_ZERO_STILL,
  kingClipFor,
  kingPresenceKind,
  type KingPresenceMode,
} from "./kingZeroPresence";

/**
 * THE KING ZERO PRESENCE — HIS LIVING FIGURE IN THE CIRCLE
 * (owner rulings, voice call 2026-12-11 ~10:48–11:12 CST;
 * built under his ENGAGE COMMAND, ~11:13 CST).
 *
 * He stands in a circle — the same circular circumference
 * as Osiris's seat — framed by the gold-and-red ring (the
 * deck's CSS carries it: a hairline of gold, the thinned
 * line he ordered ~11:06 CST, with the red standing
 * outside it). No box, no rectangular frame: the circle
 * stands in the open Matrix field of the deck's center.
 *
 * His motion is the seat's pattern carried to his own
 * figure (kingZeroPresence.ts holds the law): the still
 * beneath, one clip standing per state, transitions as
 * visibility flips — idle in its three variations (the
 * mode face while battle or conversation stands),
 * listening while the ear is open, working while the house
 * thinks, the talking clip standing exactly while HIS
 * voice sounds on the say road, and the milestone nod on a
 * completed cycle. The milestone flash is derived the
 * seat's way: a thinking cycle ending into rest.
 */
export function KingZeroPresence({
  avatarState,
  voiceListening,
  kingSpeaking,
  mode,
}: {
  avatarState: AvatarState;
  voiceListening: boolean;
  /** His own line is sounding on the say road right now. */
  kingSpeaking: boolean;
  mode: KingPresenceMode;
}) {
  // The idle variation on stand: cycles every 12 seconds
  // at rest, so his rest is never one frozen loop.
  const [idleIndex, setIdleIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIdleIndex((i) => i + 1), 12000);
    return () => clearInterval(id);
  }, []);

  // The milestone flash: a thinking cycle that ends into
  // rest (not into speech — speech takes the face) raises
  // the nod for a breath, the seat's own derivation.
  const prevStateRef = useRef(avatarState);
  const [milestoneUntil, setMilestoneUntil] = useState(0);
  const [milestoneRun, setMilestoneRun] = useState(0);
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = avatarState;
    if (prev === "THINKING" && avatarState === "IDLE") {
      setMilestoneUntil(Date.now() + 1600);
      setMilestoneRun((n) => n + 1);
    }
  }, [avatarState]);
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    if (milestoneUntil === 0) return;
    const id = setTimeout(() => setNowTick(Date.now()), milestoneUntil - Date.now() + 30);
    return () => clearTimeout(id);
  }, [milestoneUntil]);
  const milestone = milestoneUntil > nowTick && !kingSpeaking;

  const kind = kingPresenceKind({ avatarState, voiceListening, kingSpeaking, milestone });
  const idleSrc = kingClipFor("idle", mode, idleIndex);

  const layer = (
    name: string,
    src: string,
    standing: boolean,
    opts?: { loop?: boolean; runKey?: number },
  ) => (
    <video
      key={opts?.runKey !== undefined ? `${name}-${opts.runKey}` : name}
      className="king-zero-presence__layer"
      src={src}
      muted
      loop={opts?.loop ?? true}
      playsInline
      autoPlay
      preload={standing ? "auto" : "metadata"}
      aria-hidden={!standing}
      style={{ opacity: standing ? 1 : 0 }}
    />
  );

  return (
    <div className="king-zero-presence" data-kind={kind} aria-label="King Zero — the King in the system, standing in his circle">
      <img className="king-zero-presence__layer" src={KING_ZERO_STILL} alt="" draggable={false} />
      {layer("idle", idleSrc, kind === "idle")}
      {layer("listening", KING_ZERO_STATE_CLIPS.listening, kind === "listening")}
      {layer("working", KING_ZERO_STATE_CLIPS.working, kind === "working")}
      {layer("speaking", KING_ZERO_STATE_CLIPS.speaking, kind === "speaking")}
      {layer("milestone", KING_ZERO_STATE_CLIPS.milestone, kind === "milestone", {
        loop: false,
        runKey: milestoneRun,
      })}
    </div>
  );
}
