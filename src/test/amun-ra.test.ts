/**
 * AMUN-RA — seated in the Hall in the order of HISTORY, with his
 * own wording, his whole Egyptian body in reach, and the
 * approval chain over every god (owner orders, voice call
 * 2026-12-09 ~13:25–13:36 CST).
 *
 * Pinned here:
 * - his FULL profile stands first in the Hall's presentation:
 *   God first above all, Amun-Ra head of the old order, Ma'at
 *   beside him, Mehen at his boat, the Uraeus on his brow; the
 *   record carries the hidden one joined with Ra, the New
 *   Kingdom headship, the Mandjet and the Mesektet, the nightly
 *   war with Apep (Set at the prow), his titles, his governing
 *   line, and the prayer teaching as study;
 * - his face is the REAL portrait the owner picked, bound at
 *   AMUN_RA_PORTRAIT_SRC for the profile and the numbered record
 *   alike;
 * - the WORDING LAW: addressed to Amun-Ra, the reply is prompted
 *   and named as Amun-Ra — his own greeting, his own directive —
 *   never Ma'at's self-name, never Osiris's;
 * - his reach is the construct's whole Egyptian body (the
 *   foundational texts incl. Pyramid Texts 472 and Coffin Texts
 *   261 in Ritner's Mechanics, the Hall records, the history,
 *   the calendar, the prayer teaching);
 * - the APPROVAL CHAIN + READINESS LAW rides in every god's
 *   directive and stands presented in the Hall, with GOD named
 *   Commander in Chief and the owner's direct word the exception;
 * - Mehen's and the Uraeus's beast profiles name their posts
 *   under him.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  AMUN_RA_GREETING,
  AMUN_RA_SPEAKER_NAME,
  APPROVAL_CHAIN,
  APPROVAL_CHAIN_LAW,
  amunRaSpeakerDirective,
  detectAmunRaAddress,
  seatSpeakerDirective,
  speakerDirective,
} from "../avatar/addressee";
import { beastById } from "../avatar/beasts";
import {
  AMUN_RA,
  AMUN_RA_PROFILE,
  APPROVAL_CHAIN_BLOCKS,
  HALL_SECTION_ORDER,
  OLD_ORDER_BESIDE_HIM_LINE,
  OLD_ORDER_GOD_FIRST_LINE,
  amunRaCallAnswer,
  amunRaCallTarget,
} from "../avatar/deities";
import { FOUNDATIONAL_KNOWLEDGE } from "../avatar/foundationalKnowledge";
import { AMUN_RA_DOMAIN, AMUN_RA_PERSONALITY } from "../avatar/godPresence";
import { AMUN_RA_PORTRAIT_SRC } from "../avatar/medallionPortraits";

const profileText = AMUN_RA_PROFILE.blocks
  .flatMap((b) => [b.heading ?? "", ...b.paragraphs])
  .join("\n");

const blockByHeading = (heading: string) =>
  AMUN_RA_PROFILE.blocks.find((b) => b.heading === heading);

describe("Amun-Ra — the full profile in the old order", () => {
  it("stands first in the Hall's presentation, God first above all", () => {
    expect(HALL_SECTION_ORDER[0]).toBe("the-old-order");
    expect(OLD_ORDER_GOD_FIRST_LINE).toContain("GOD stands first, above all");
    expect(OLD_ORDER_BESIDE_HIM_LINE).toContain("Ma'at stands beside him as truth and balance");
    expect(OLD_ORDER_BESIDE_HIM_LINE).toContain("Mehen is coiled around his boat");
    expect(OLD_ORDER_BESIDE_HIM_LINE).toContain("The Uraeus stands on his brow");
    expect(AMUN_RA_PROFILE.subtitle).toContain("Head of the old order");
  });

  it("carries the record whole: hidden one, headship, the barque, the nightly war", () => {
    expect(profileText).toContain("the Hidden One");
    expect(profileText).toContain("joined with Ra");
    expect(profileText).toContain("New Kingdom");
    expect(profileText).toContain("king of the gods");
    expect(profileText).toContain("Karnak");
    expect(profileText).toContain("Mandjet");
    expect(profileText).toContain("Mesektet");
    expect(profileText).toContain("Apep");
    // Set's prow post against Apep, in the record where it belongs.
    expect(profileText).toContain("Set");
    expect(profileText).toContain("stands at the prow");
    // The break is not left out.
    expect(profileText).toContain("Akhenaten");
  });

  it("carries the rightful forms of address from the record", () => {
    const titles = blockByHeading("The Rightful Forms of Address");
    expect(titles?.layer).toBe("record");
    const text = titles?.paragraphs.join("\n") ?? "";
    expect(text).toContain("King of the Gods");
    expect(text).toContain("Lord of the Thrones of the Two Lands");
    expect(text).toContain("Lord of Heaven");
    expect(text).toContain("The Hidden One");
  });

  it("states his governing line: conduct bound to the record", () => {
    const governing = blockByHeading("His Governing Line — Conduct Bound to the Record");
    expect(governing?.layer).toBe("record");
    const text = governing?.paragraphs.join("\n") ?? "";
    expect(text).toContain("bound to Egyptian history as it has been found so far");
    expect(text).toContain("stays inside that measure");
  });

  it("teaches prayer as Egypt prayed it — as study, no false idol", () => {
    const teaching = blockByHeading("Learning to Pray as Egypt Prayed — Study");
    expect(teaching?.layer).toBe("record");
    const text = teaching?.paragraphs.join("\n") ?? "";
    expect(text).toContain("rising sun");
    expect(text).toContain("bread, beer, and incense");
    expect(text).toContain("prt-khrw");
    expect(text).toContain("going-forth of the voice");
    expect(text).toContain("Ma'at's feather");
    const frame = blockByHeading("The Study's Frame — By His Order");
    expect(frame?.layer).toBe("captains-order");
    expect(frame?.paragraphs.join("\n")).toContain("never crossed into a false idol");
  });

  it("his face is the real portrait the owner picked, bound in both places", () => {
    expect(AMUN_RA_PROFILE.portrait).toBe(AMUN_RA_PORTRAIT_SRC);
    expect(AMUN_RA.portrait).toBe(AMUN_RA_PORTRAIT_SRC);
    expect(AMUN_RA_PROFILE.portrait).toBe("/amun-ra-presence/face.webp");
    const onDisk = join(process.cwd(), "public", "amun-ra-presence", "face.webp");
    expect(existsSync(onDisk)).toBe(true);
  });

  it("his reach is the whole Egyptian body, named in his profile and his domain", () => {
    const reach = blockByHeading("His Reach — By His Order");
    const text = reach?.paragraphs.join("\n") ?? "";
    expect(text).toContain("Pyramid Texts spell 472");
    expect(text).toContain("Coffin Texts spell 261");
    expect(text).toContain("Ritner");
    expect(text).toContain("not from a summary of himself");
    expect(AMUN_RA_DOMAIN.focusLine).toContain("Pyramid Texts spell 472");
    expect(AMUN_RA_DOMAIN.focusLine).toContain("Coffin Texts spell 261");
    expect(AMUN_RA_DOMAIN.focusLine).toContain("Egyptian calendar");
    // The body he reaches actually stands in the construct.
    const ids = FOUNDATIONAL_KNOWLEDGE.map((e) => e.id);
    expect(ids).toContain("heka-spell-472");
    expect(ids).toContain("heka-spell-261");
    expect(AMUN_RA_PERSONALITY.groundedIn).toContain("Mandjet");
  });
});

describe("the wording law — Amun-Ra speaks as Amun-Ra", () => {
  it("his directive names him and bans Ma'at's and Osiris's self-names in his mouth", () => {
    const directive = amunRaSpeakerDirective();
    expect(AMUN_RA_SPEAKER_NAME).toBe("Amun-Ra");
    expect(directive).toContain("You are speaking as Amun-Ra");
    expect(directive).toContain("NOT Ma'at and NOT Osiris");
    expect(directive).toContain('"I am Ma\'at"');
    expect(directive).toContain('"I am Osiris"');
    expect(directive).toContain('"I hear you, Zero."');
    expect(directive).toContain("never as Captain");
    expect(directive).toContain("the hidden one joined with Ra the sun");
  });

  it("his greeting is his own", () => {
    expect(AMUN_RA_GREETING).toContain("Amun-Ra");
    expect(AMUN_RA_GREETING).toContain("the hidden one made manifest as the sun");
    expect(AMUN_RA_GREETING).not.toContain("truth, balance, and order — the presence seated");
  });

  it("an address to him is detected; talk about him is not an address", () => {
    expect(detectAmunRaAddress("Amun-Ra, can you hear me?")).toBe(true);
    expect(detectAmunRaAddress("talk to Amun Ra")).toBe(true);
    expect(detectAmunRaAddress("ask Amun-Ra about the calendar")).toBe(true);
    expect(detectAmunRaAddress("Amun-Ra")).toBe(true);
    expect(detectAmunRaAddress("Amun-Ra is the head of the old order")).toBe(false);
    expect(detectAmunRaAddress("What did Amun-Ra do at dawn?")).toBe(false);
  });

  it("calling him by name brings his profile and his own greeting forward", () => {
    expect(amunRaCallTarget("call Amun-Ra")).toBe(AMUN_RA_PROFILE);
    expect(amunRaCallTarget("summon Ra")).toBe(AMUN_RA_PROFILE);
    expect(amunRaCallTarget("Amun Ra, come here")).toBe(AMUN_RA_PROFILE);
    expect(amunRaCallTarget("tell me about Amun-Ra")).toBeNull();
    const answer = amunRaCallAnswer();
    expect(answer.startsWith(AMUN_RA_GREETING)).toBe(true);
    expect(answer).toContain("Head of the old order");
  });

  it("his profile stands in the record — the window no longer presents him (unseated 2026-12-14, never deleted)", () => {
    const source = readFileSync(
      join(process.cwd(), "src", "avatar", "DeitiesWindow.tsx"),
      "utf8",
    );
    // The presented order is the Igbo order now; the Egyptian
    // presentation is unseated from this window. His profile,
    // his call, and his record stand whole in deities.ts —
    // kept, unrendered.
    expect(source).not.toContain("AMUN_RA_PROFILE");
    expect(source).not.toContain("The Old Order — As History Keeps It");
    expect(source).toContain("CHUKWU_FIGURE");
    expect(AMUN_RA_PROFILE.name).toBe("Amun-Ra");
    expect(amunRaCallTarget("call Amun-Ra")).toBe(AMUN_RA_PROFILE);
  });
});

describe("the approval chain + readiness law — every god", () => {
  it("names the climb in order and the structure at its top", () => {
    expect(APPROVAL_CHAIN).toEqual([
      "the god at his post",
      "Ma'at",
      "Ra",
      "the owner and Ra together",
    ]);
    expect(APPROVAL_CHAIN_LAW).toContain("sharp, fast, and quick");
    expect(APPROVAL_CHAIN_LAW).toContain("out-of-bounds thought process");
    expect(APPROVAL_CHAIN_LAW).toContain("first to Ma'at");
    expect(APPROVAL_CHAIN_LAW).toContain("she sends it to Ra");
    expect(APPROVAL_CHAIN_LAW).toContain("the owner and the sun god deal with it together");
    expect(APPROVAL_CHAIN_LAW).toContain("overrides the climb");
    expect(APPROVAL_CHAIN_LAW).toContain("READY");
    expect(APPROVAL_CHAIN_LAW).toContain("GOD, Commander in Chief at the very top of everything");
    expect(APPROVAL_CHAIN_LAW).toContain("not the military way");
  });

  it("rides in every god's directive, from each one's place in it", () => {
    for (const god of ["anubis", "montu", "osiris"] as const) {
      const directive = speakerDirective(god);
      expect(directive).toContain("climbs the chain: first to Ma'at");
      expect(directive).toContain("standing state is READY");
    }
    expect(seatSpeakerDirective()).toContain("climbs to you FIRST");
    expect(seatSpeakerDirective()).toContain("standing state is READY");
    expect(amunRaSpeakerDirective()).toContain("climbs to you, Ra");
    expect(amunRaSpeakerDirective()).toContain("standing state is READY");
  });

  it("stands presented in the Hall, Protocol X undisturbed beside it", () => {
    const text = APPROVAL_CHAIN_BLOCKS.flatMap((b) => b.paragraphs).join("\n");
    expect(text).toContain(APPROVAL_CHAIN_LAW);
    expect(text).toContain("Protocol X remains the dire-emergency road");
    expect(APPROVAL_CHAIN_BLOCKS[0]?.layer).toBe("captains-order");
  });
});

describe("his guardians name their posts under him", () => {
  it("Mehen: coiled around the boat of Amun-Ra", () => {
    const mehen = beastById("mehen");
    const post = mehen?.blocks
      .filter((b) => b.layer === "captains-order")
      .flatMap((b) => b.paragraphs)
      .join("\n");
    expect(post).toContain("under Amun-Ra");
  });

  it("the Uraeus: on the brow of Amun-Ra", () => {
    const uraeus = beastById("uraeus");
    const post = uraeus?.blocks
      .filter((b) => b.layer === "captains-order")
      .flatMap((b) => b.paragraphs)
      .join("\n");
    expect(post).toContain("brow of Amun-Ra");
  });
});
