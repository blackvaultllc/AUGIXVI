import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SEAT_SPEAKER_NAME, seatSpeakerDirective } from "@/avatar/addressee";

/**
 * THE SEAT SPEAKER — OSIRIS, RESTORED (owner ruling, voice
 * call 2026-12-09 ~21:15 CST, executing his conditional
 * ruling of ~20:22 the same evening).
 *
 * The seat is Osiris's again: the stage's standing
 * conversation renders under his picture and his name, and
 * the reply prompt speaks as him — the unaddressed
 * conversation speaks as Osiris (his directive rides last,
 * his name on the record), an addressed god keeps his own
 * directive, and no prompt path defaults to another name.
 * Ma'at stands in her place in the system — the top
 * standard, truth, balance, and order — and her name never
 * stands over his picture, as his never stood over hers.
 */
const stageSource = readFileSync(
  resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const phoneBrainSource = readFileSync(
  resolve(process.cwd(), "src/avatar/phoneBrain.ts"),
  "utf8",
);

describe("the seat directive — Osiris speaks from his seat", () => {
  it("names him, his office, and his address of the owner", () => {
    const directive = seatSpeakerDirective();
    expect(directive).toContain("You are speaking as Osiris");
    expect(directive).toContain("keeper and judge of what has passed");
    expect(directive).toContain('"I hear you, Zero."');
    expect(directive).toContain("never as Captain");
    expect(SEAT_SPEAKER_NAME).toBe("Osiris");
  });

  it("bans self-naming as Ma'at or Anubis from his seat", () => {
    const directive = seatSpeakerDirective();
    expect(directive).toContain("You are NOT Ma'at and NOT Anubis");
    expect(directive).toContain('"I am Ma\'at"');
    expect(directive).toContain("never name yourself with their names");
    expect(directive).toContain(
      "Ma'at stands above this house as truth, balance, and order",
    );
  });

  it("the stage selects the seat directive when no god is explicitly addressed", () => {
    expect(stageSource).toContain("addresseeExplicitRef.current");
    expect(stageSource).toContain("? speakerDirective(addresseeRef.current)");
    expect(stageSource).toContain(": seatSpeakerDirective()");
    // A move away from the default marks the explicit call; the
    // detection seam marks an explicit address of the default god.
    expect(stageSource).toContain(
      "addresseeExplicitRef.current = next !== DEFAULT_ADDRESSEE",
    );
  });

  it("the record carries his name for seat replies — label and words, one state", () => {
    expect(stageSource).toContain("speaker: addresseeExplicitRef.current");
    expect(stageSource).toContain(": SEAT_SPEAKER_NAME");
  });

  it("the seat's unaddressed lines carry HIS god id to the say path — the audio fix", () => {
    // The audio fix of the restoration (owner order 2026-12-09
    // ~21:15 CST): getSpeakerGod resolves the seat occupant's
    // id for unaddressed lines, so the core speaks them in his
    // own Voice Lab assignment — not the brain default's.
    expect(stageSource).toContain(
      'addresseeExplicitRef.current ? addresseeRef.current : "osiris"',
    );
  });

  it("the phone brain's unaddressed leg rides the seat directive too", () => {
    expect(phoneBrainSource).toContain("seatSpeakerDirective()");
    expect(phoneBrainSource).toContain('addressee !== "anubis"');
  });
});
