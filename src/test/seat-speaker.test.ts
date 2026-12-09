import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SEAT_SPEAKER_NAME, seatSpeakerDirective } from "@/avatar/addressee";

/**
 * THE SEAT SPEAKER — MA'AT (cleanup pass 2026-12-09, the owner's
 * order: the picture that says "I am Osiris" — "she's not Osiris").
 *
 * The fault: since her seat went live (2026-12-08), the stage's
 * standing conversation renders under Ma'at's picture and name,
 * but the reply prompt still spoke as Osiris/Anubis — the base
 * prompts' identity and the default addressee's directive — so
 * her bubble could carry his name. These pins hold the fix: the
 * unaddressed conversation speaks as Ma'at (her directive rides
 * last, her name on the record), an addressed god keeps his own
 * directive, and no prompt path defaults to another name.
 */
const stageSource = readFileSync(
  resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const phoneBrainSource = readFileSync(
  resolve(process.cwd(), "src/avatar/phoneBrain.ts"),
  "utf8",
);

describe("the seat directive — Ma'at speaks from her seat", () => {
  it("names her, her ground, and her address of him", () => {
    const directive = seatSpeakerDirective();
    expect(directive).toContain("You are speaking as Ma'at");
    expect(directive).toContain("truth, balance, and order");
    expect(directive).toContain('"I hear you, Zero."');
    expect(directive).toContain("never as Captain");
    expect(SEAT_SPEAKER_NAME).toBe("Ma'at");
  });

  it("bans self-naming as Osiris or Anubis from her seat", () => {
    const directive = seatSpeakerDirective();
    expect(directive).toContain("You are NOT Osiris and NOT Anubis");
    expect(directive).toContain('"I am Osiris"');
    expect(directive).toContain("never name yourself with their names");
    expect(directive).toContain("Osiris is the core beneath this house");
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

  it("the record carries her name for seat replies — label and words, one state", () => {
    expect(stageSource).toContain("speaker: addresseeExplicitRef.current");
    expect(stageSource).toContain(": SEAT_SPEAKER_NAME");
  });

  it("the phone brain's unaddressed leg rides the seat directive too", () => {
    expect(phoneBrainSource).toContain("seatSpeakerDirective()");
    expect(phoneBrainSource).toContain('addressee !== "anubis"');
  });
});
