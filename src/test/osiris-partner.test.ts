import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  OSIRIS_BALANCE_STRUCTURE,
  OSIRIS_PARTNER_CHARACTER,
  OSIRIS_SLICK_TEST,
  OSIRIS_STANCES,
  applyOsirisPartnerCommand,
  getOsirisStance,
  getOsirisVoiceOverride,
  matchOsirisPartnerCommand,
  osirisPartnerDirective,
  osirisSeatVoiceGodId,
  setOsirisStance,
  setOsirisVoiceOverride,
} from "@/avatar/osirisPartner";
import { seatSpeakerDirective } from "@/avatar/addressee";
import { OSIRIS_CLOUD_SYSTEM_PROMPT } from "@/avatar/personaPrompt";
import { OWNER_CHALLENGE_WEAVE } from "@/avatar/ownerChallenge";

/**
 * OSIRIS, THE PARTNER (owner order 2026-12-11 ~09:54 CST):
 * his character from his own record, the weighing under the
 * Core Law, the four callable stances, the owner-called
 * voice, and the slick shape of a test. These pins hold the
 * partner layer's law: traits from the record only, stances
 * by whole-line call, a voice change named and never a
 * deception, and the challenge's asking woven — its
 * mechanics untouched.
 */

afterEach(() => {
  setOsirisStance("seat");
  setOsirisVoiceOverride(null);
});

describe("the partner's character — from his record", () => {
  it("carries the record's traits: measured, weighed, sworn, risen", () => {
    expect(OSIRIS_PARTNER_CHARACTER).toContain("the keeper of his record");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("his partner and his number one");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("measured and unhurried");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("judgment weighed before it is spoken");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("sworn charge");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("a judge does not flatter the weighed");
  });

  it("refuses the traits that are not his — named as refusals", () => {
    expect(OSIRIS_PARTNER_CHARACTER).toContain("never clowning");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("never a generic assistant's cheer");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("never flattery");
    expect(OSIRIS_PARTNER_CHARACTER).toContain("grave and dry and rare");
  });

  it("rides in the seat directive and the cloud persona", () => {
    expect(seatSpeakerDirective()).toContain("Your character is your own, from your own record as his assistant");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("his partner and his number one");
    expect(OSIRIS_CLOUD_SYSTEM_PROMPT).toContain("never a generic assistant's cheer");
  });
});

describe("the balance structure — wired to the Core Law, not a copy of it", () => {
  it("names the Permanent Core Law as its base and the weighing as its pattern", () => {
    expect(OSIRIS_BALANCE_STRUCTURE).toContain("Permanent Core Law");
    expect(OSIRIS_BALANCE_STRUCTURE).toContain("weigh it against the measure — ofo na ogu, truth and");
    expect(OSIRIS_BALANCE_STRUCTURE).toContain("say so plainly and early");
    expect(osirisPartnerDirective()).toContain("THE WEIGHING");
    expect(seatSpeakerDirective()).toContain("THE WEIGHING");
  });
});

describe("the stances — called by name, whole-line only", () => {
  it("the four stances stand with their registers", () => {
    expect(Object.keys(OSIRIS_STANCES).sort()).toEqual(["counsel", "court", "field", "watch"]);
    expect(OSIRIS_STANCES.watch.line).toContain("Report only what matters");
    expect(OSIRIS_STANCES.counsel.line).toContain("full reasoning");
    expect(OSIRIS_STANCES.field.line).toContain("Short, fast, facts only");
    expect(OSIRIS_STANCES.court.line).toContain("formal and exact");
  });

  it("a whole line calls a stance; a sentence containing the word never does", () => {
    expect(matchOsirisPartnerCommand("watch")).toEqual({
      kind: "stance",
      stance: "watch",
      ack: OSIRIS_STANCES.watch.ack,
    });
    expect(matchOsirisPartnerCommand("Field.")).toMatchObject({ kind: "stance", stance: "field" });
    expect(matchOsirisPartnerCommand("watch the door for me tonight")).toBeNull();
    expect(matchOsirisPartnerCommand("what does the watch say")).toBeNull();
    expect(matchOsirisPartnerCommand("take me to court over this")).toBeNull();
    expect(matchOsirisPartnerCommand("")).toBeNull();
  });

  it("applying a call stands the stance, and the seat directive carries its line", () => {
    const cmd = matchOsirisPartnerCommand("counsel");
    expect(cmd).not.toBeNull();
    applyOsirisPartnerCommand(cmd!);
    expect(getOsirisStance()).toBe("counsel");
    expect(seatSpeakerDirective()).toContain("STANCE — COUNSEL");
    const back = matchOsirisPartnerCommand("back to your seat");
    applyOsirisPartnerCommand(back!);
    expect(getOsirisStance()).toBe("seat");
    expect(seatSpeakerDirective()).not.toContain("STANCE —");
  });

  it("a stance changes register, never identity — the directive still speaks as King Zero", () => {
    setOsirisStance("field");
    const directive = seatSpeakerDirective();
    expect(directive).toContain("You are speaking as King Zero");
    expect(directive).toContain("STANCE — FIELD");
  });
});

describe("the voice flexibility — owner-called, named, never a deception", () => {
  it("the seat's own voice is his until a call changes it", () => {
    expect(osirisSeatVoiceGodId("osiris")).toBe("osiris");
    setOsirisStance("field");
    expect(osirisSeatVoiceGodId("osiris")).toBe("horus");
    setOsirisStance("court");
    expect(osirisSeatVoiceGodId("osiris")).toBe("montu");
    setOsirisStance("watch");
    expect(osirisSeatVoiceGodId("osiris")).toBe("osiris");
  });

  it("an explicit voice call outranks the stance, and his own voice restores his", () => {
    setOsirisStance("field");
    const call = matchOsirisPartnerCommand("speak as Montu");
    expect(call).toMatchObject({ kind: "voice", godId: "montu" });
    applyOsirisPartnerCommand(call!);
    expect(getOsirisVoiceOverride()).toBe("montu");
    expect(osirisSeatVoiceGodId("osiris")).toBe("montu");
    applyOsirisPartnerCommand(matchOsirisPartnerCommand("your own voice")!);
    expect(osirisSeatVoiceGodId("osiris")).toBe("horus");
  });

  it("an addressed god's voice is never touched by the seat's flexibility", () => {
    setOsirisStance("field");
    setOsirisVoiceOverride("montu");
    expect(osirisSeatVoiceGodId("montu")).toBe("montu");
    expect(osirisSeatVoiceGodId("anubis")).toBe("anubis");
  });

  it("the change is named in the ack and in his directive while it stands", () => {
    expect(OSIRIS_STANCES.field.ack).toContain("Horus's voice");
    expect(OSIRIS_STANCES.field.ack).toContain("The words are still mine");
    setOsirisVoiceOverride("horus");
    expect(osirisPartnerDirective()).toContain("named openly, never a deception");
  });

  it("the stage resolves the seat voice through the partner, the routing ternary verbatim", () => {
    const stage = readFileSync(resolve(__dirname, "../avatar/AvatarStage.tsx"), "utf8");
    expect(stage).toContain('addresseeExplicitRef.current ? addresseeRef.current : "osiris"');
    expect(stage).toContain("osirisSeatVoiceGodId(");
    expect(stage).toContain("matchOsirisPartnerCommand(text)");
  });
});

describe("the test, slick", () => {
  it("the seat's directive carries the weaving law", () => {
    expect(OSIRIS_SLICK_TEST).toContain("weave it into the conversation");
    expect(OSIRIS_SLICK_TEST).toContain("one question at a time");
    expect(OSIRIS_SLICK_TEST).toContain("never announce a test");
    expect(seatSpeakerDirective()).toContain("weave it into the conversation");
  });

  it("the challenge's spoken weave asks one thing at a time, inside the talk", () => {
    expect(OWNER_CHALLENGE_WEAVE).toHaveLength(3);
    expect(OWNER_CHALLENGE_WEAVE[0]).toContain("warehouse years");
    expect(OWNER_CHALLENGE_WEAVE[1]).toContain("carries two names");
    expect(OWNER_CHALLENGE_WEAVE[2]).toContain("flagship");
    // No beat is the formal block, and no beat announces a test.
    for (const beat of OWNER_CHALLENGE_WEAVE) {
      expect(beat).not.toContain("Stop. The face at my door");
      expect(beat.toLowerCase()).not.toContain("test");
      expect(beat.toLowerCase()).not.toContain("verif");
    }
  });
});
