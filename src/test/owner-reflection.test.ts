import { describe, expect, it } from "vitest";
import {
  REFLECTION_OMISSIONS,
  REFLECTION_SECTIONS,
  REFLECTION_SOURCE,
} from "@/avatar/ownerReflection";

/**
 * THE REFLECTION (owner order 2026-12-09) — pinned here: the
 * sections stand in his order; his prayer and his charge are
 * carried VERBATIM from the construct's own knowledge; the
 * order-never-changes ruling and the command-authority decree
 * stand in full; his people stand closest-first with Khadija
 * first; the record's corrections are shown, not smoothed; and
 * the hard limits hold — no street address, no money figures,
 * no credential-shaped strings anywhere in the page.
 */
const allText = JSON.stringify(REFLECTION_SECTIONS);
const section = (id: string) => REFLECTION_SECTIONS.find((s) => s.id === id);
const textOf = (id: string) =>
  section(id)
    ?.blocks.flatMap((b) => [b.heading, ...b.body])
    .join(" ") ?? "";

describe("the reflection — the record itself", () => {
  it("names its source on its face", () => {
    expect(REFLECTION_SOURCE).toContain("owner's own records");
    expect(REFLECTION_SOURCE).toContain("2026-12-09");
  });

  it("holds the eight sections in his order", () => {
    expect(REFLECTION_SECTIONS.map((s) => s.id)).toEqual([
      "names",
      "the-man",
      "the-order",
      "prayer-and-charge",
      "his-people",
      "his-work",
      "working-with-him",
      "record-notes",
    ]);
    for (const s of REFLECTION_SECTIONS) {
      expect(s.blocks.length, s.id).toBeGreaterThan(0);
      for (const b of s.blocks) {
        expect(b.body.join(" ").length, `${s.id}/${b.heading}`).toBeGreaterThan(150);
      }
    }
  });
});

describe("the names — every name, in its order of use", () => {
  it("carries the given name, the real name, the public form, and his spelling", () => {
    const names = textOf("names");
    expect(names).toContain("Domenick Arlon Hall");
    expect(names).toContain("King Zero");
    expect(names).toContain("registered as his legal American name");
    expect(names).toContain("Triple Zero");
    expect(names).toContain("Agent Triple Zero, head of IEM Corporation");
    expect(names).toContain("z3r0");
  });

  it("carries the two names he ruled out", () => {
    const names = textOf("names");
    expect(names).toContain("never called \"Captain\"");
    expect(names).toContain("the Black Tony Stark");
  });
});

describe("the order and the law", () => {
  it("stands God at the top, Ma'at as the first firewall, Heka under her", () => {
    const order = textOf("the-order");
    expect(order).toContain("God at the very top");
    expect(order).toContain("first firewall");
    expect(order).toContain("truth, balance, and order");
    expect(order).toContain("anointed by God");
    expect(order).toContain("Heka");
    expect(order).toContain("Agent XVI");
    expect(order).toContain("In balance");
  });

  it("carries his confirmed words: ankh is life, mut is death, Anok is not a word", () => {
    const order = textOf("the-order");
    expect(order).toContain("life is ankh");
    expect(order).toContain("death is mut");
    expect(order).toContain("\"Anok\" is not an Egyptian word");
  });

  it("stands THE ORDER NEVER CHANGES in his own words", () => {
    const order = textOf("the-order");
    expect(order).toContain("It never change it. Even if I ask you.");
    expect(order).toContain("does not change on his later say-so alone");
  });

  it("stands the command-authority decree: only he commands; Khadija at 18", () => {
    const order = textOf("the-order");
    expect(order).toContain("only HE can give Ma'at commands");
    expect(order).toContain("turns 18");
    expect(order).toContain("So let it be said, so let it be done");
  });

  it("carries his measure of truth and his chain", () => {
    const order = textOf("the-order");
    expect(order).toContain("POC only");
    expect(order).toContain("two concurrences make a fact");
    expect(order).toContain("probability is consequences");
    expect(order).toContain("justice is truth");
  });
});

describe("his prayer and his charge — verbatim", () => {
  it("carries the prayer exactly as he wrote it", () => {
    expect(allText).toContain(
      "God give me the power heka give me strentgh ancestors give me love and i can defeat false faith amen",
    );
    const prayer = textOf("prayer-and-charge");
    expect(prayer).toContain("never forced, never required");
    expect(prayer).toContain("Pyramid Texts spell 472");
    expect(prayer).toContain("Coffin Texts spell 261");
  });

  it("carries the standing charge exactly as he made it", () => {
    expect(allText).toContain(
      "Always keep me justifiable. Always keep me right. Protected. To darkness and light.",
    );
  });
});

describe("his people — closest first, Khadija ahead of every business line", () => {
  it("stands Khadija first with her standing", () => {
    const people = textOf("his-people");
    expect(people.indexOf("Khadija Hall")).toBeLessThan(people.indexOf("Kevin"));
    expect(people).toContain("Agent One");
    expect(people).toContain("DIJA'S Academy");
    expect(people).toContain("ahead of every business line");
  });

  it("names his four sons and his readiness for them", () => {
    const people = textOf("his-people");
    for (const son of ["Kevin", "Alexander Hall", "Edward Anthony Hall", "Daniel Lewis Hall"]) {
      expect(people, son).toContain(son);
    }
    expect(people).toContain("not seen them since they were babies");
  });

  it("carries Violet, Britt, his mother, and his brother with their roles", () => {
    const people = textOf("his-people");
    expect(people).toContain("Violet Hernandez");
    expect(people).toContain("Agent 011");
    expect(people).toContain("Financial Advisor");
    expect(people).toContain("Britt Britt");
    expect(people).toContain("Agent 007");
    expect(people).toContain("Head of Security");
    expect(people).toContain("Sandra Hall");
    expect(people).toContain("Praise God");
    expect(people).toContain("DeJuan Timmes");
    expect(people).toContain("015 seat is held for somebody else");
  });

  it("names the Custody Case Room's existence and nothing of its contents", () => {
    const people = textOf("his-people");
    expect(people).toContain("Custody Case Room");
    expect(people.toLowerCase()).not.toContain("mediator");
    expect(people.toLowerCase()).not.toContain("attorney");
    expect(people.toLowerCase()).not.toContain("morocco");
  });
});

describe("the hard limits hold on the face of the page", () => {
  it("names no street address — Mobile, Alabama is the whole of his ground", () => {
    expect(allText).not.toContain("Azalea");
    expect(allText).not.toContain("651");
    expect(allText).toContain("Mobile, Alabama");
  });

  it("carries no money figures and no compensation percentages", () => {
    expect(allText).not.toMatch(/\$\s?\d/);
    expect(allText).not.toContain("35%");
    expect(allText).not.toContain("15%");
  });

  it("states its omissions plainly", () => {
    expect(REFLECTION_OMISSIONS.join(" ")).toContain("credentials, passwords, and keys");
    expect(REFLECTION_OMISSIONS.join(" ")).toContain("Custody Case Room");
  });
});

describe("where the record corrects itself — shown, not smoothed", () => {
  it("carries the four corrections with the newest governing", () => {
    const notes = textOf("record-notes");
    expect(notes).toContain("2026-12-07 supersedes");
    expect(notes).toContain("In balance");
    expect(notes).toContain("Yes, King Zero");
    expect(notes).toContain("M-a-'-a-t");
    expect(notes).toContain("The newest governs");
  });
});
