import { useEffect, useRef, useState } from "react";
import type { AvatarState } from "./AvatarBridge";
import { MILESTONE_FLASH_MS, presenceKindFor, type AugiePresenceKind } from "./presenceState";

/**
 * MA'AT IN THE SEAT (owner order, voice call 2026-12-08 — the
 * live swap, on the approved proof of the Ma'at Exact Avatar —
 * Stage Sandbox): Ma'at takes the medallion seat in the same
 * value Osiris held it. Her figure is HER OWN — the exact
 * avatar, dark skin, the gold feather upright on a gold
 * circlet, the broad gold collar, the black dress with red
 * trim — carried as her own prepared motion clips (the
 * alpha-keyed animated WebPs in public/maat-presence, the
 * same files the approved sandbox carries).
 *
 * THE STATE MAPPING IS THE SANDBOX'S, exactly as approved:
 * - ON OPEN she WAKES: the waking clip plays once (~5s), then
 *   she settles to the idle loop. A working state reached
 *   during the wake stands in her place, as a pressed control
 *   did in the sandbox.
 * - IDLE is her living state, filling the medallion.
 * - WORKING (the brain thinking) and WAITING (the ear open)
 *   are her WORKING clip — she wears the gold headphones and
 *   types at the gold laptop in it herself. The headphones
 *   state is her clip, never an overlay.
 * - MAKING (carrying out an action) is her making clip.
 * - MILESTONE (a thinking cycle just completed) flashes her
 *   milestone clip for the same brief window Osiris's did.
 * - SPEAKING is her idle clip with the seat's speaking glow:
 *   her clips are silent and no lip movement is faked.
 * - STILL (the poster) stands wherever a still is needed.
 *
 * NO CSS MOTION IS LAID OVER HER (the sandbox's law): no gaze
 * rig, no breath, no aura — every movement on screen is the
 * movement in her own frames. The clip is chosen by the same
 * presenceKindFor signals the stage already tracks, so her
 * face only ever shows what the construct is doing.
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

export function MaatPresence({
  ready,
  avatarState,
  voiceListening,
  acting,
  captioned = true,
}: {
  ready: boolean;
  avatarState: AvatarState;
  voiceListening: boolean;
  acting: boolean;
  /** Her name under the face. The seat's medallion carries
   *  her name plate instead and passes captioned={false}. */
  captioned?: boolean;
}) {
  const [milestone, setMilestone] = useState(false);
  const previousState = useRef<AvatarState>(avatarState);

  useEffect(() => {
    const was = previousState.current;
    previousState.current = avatarState;
    if (was !== "THINKING" || avatarState === "THINKING") return;
    // A thinking cycle just completed — flash the milestone
    // face, then fall back to whatever she is doing now.
    setMilestone(true);
    const timer = window.setTimeout(() => setMilestone(false), MILESTONE_FLASH_MS);
    return () => window.clearTimeout(timer);
  }, [avatarState]);

  // ON OPEN SHE WAKES (the sandbox's law): the waking clip
  // plays once, about five seconds, then she settles to idle.
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setAwake(true), MAAT_WAKING_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const kind = presenceKindFor({
    ready,
    avatarState,
    voiceListening,
    acting,
    milestone,
  });
  // The wake stands unless real work reaches her first
  // (working, making, milestone) — a state change during the
  // wake stands in its place, as in the sandbox.
  const waking =
    !awake && kind !== "working" && kind !== "making" && kind !== "milestone";
  const asset = waking
    ? { src: "/maat-presence/waking.webp", label: "waking" }
    : MAAT_CLIPS[kind];

  return (
    <div className="osiris-presence">
      <div
        className="augie-presence maat-presence"
        data-presence={waking ? "waking" : kind}
        role="img"
        aria-label={`Ma'at — Truth, Balance, Order, ${asset.label}`}
        title={`Ma'at — Truth, Balance, Order, ${asset.label}`}
      >
        <img
          key={asset.src}
          className="augie-presence__video maat-presence__img"
          src={asset.src}
          alt=""
          draggable={false}
        />
      </div>
      {captioned && (
        <span className="osiris-presence__caption" aria-hidden="true">
          Ma&apos;at
        </span>
      )}
    </div>
  );
}
