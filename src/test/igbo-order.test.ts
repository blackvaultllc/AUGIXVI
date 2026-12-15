/**
 * THE IGBO ORDER — content integrity (owner order, voice
 * call 2026-12-14). The order of his own strongest line
 * stands presented in the construct: Chukwu at the top by
 * name and symbol only — no face, no figure, ever — the
 * Alusi with their domains as the truth library states
 * them, Ikenga, the personal chi and the ndichie as
 * presences (no invented faces), ofo na ogu, the theory
 * held as theory, and the study ground of the languages he
 * is to learn. Every line traces to the truth library files
 * (igbo-odinani.md, igbo-language.md, yoruba-language.md,
 * yoruba-learning-path.md); nothing is imported from any
 * other guide.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ALUSI_FIGURES,
  CHUKWU_FIGURE,
  CHI_FIGURE,
  IGBO_ALPHABET_LINE,
  IGBO_LANGUAGE_POINTS,
  IGBO_ORDER_FIGURES,
  IGBO_ORDER_STANDING_LINE,
  IGBO_ORDER_THEORY,
  IKENGA_FIGURE,
  NDICHIE_FIGURE,
  OFO_NA_OGU_FIGURE,
  YORUBA_LANGUAGE_POINTS,
  YORUBA_LEARNING_STAGES,
  YORUBA_TIME_LINE,
} from "@/avatar/igboOrder";
import {
  AGAMOSS_PORTRAIT_SRC,
  AGWU_PORTRAIT_SRC,
  ALA_PORTRAIT_SRC,
  AMADIOHA_PORTRAIT_SRC,
  ANYANWU_PORTRAIT_SRC,
  CHUKWU_SYMBOL_SRC,
  IDEMILI_PORTRAIT_SRC,
  IKENGA_PORTRAIT_SRC,
  SEAT_SYMBOL_SRC,
} from "@/avatar/medallionPortraits";
import { PRESENCE_ASSETS, PRESENCE_POSTER } from "@/avatar/presenceState";
import { SPEAKING_SHEET_URLS } from "@/avatar/mattedSpeaking";

const publicPath = (src: string) => resolve(process.cwd(), "public", src.replace(/^\//, ""));

describe("Chukwu — the highest power, by name and symbol only", () => {
  it("stands first in the presented order", () => {
    expect(IGBO_ORDER_FIGURES[0]).toBe(CHUKWU_FIGURE);
    expect(CHUKWU_FIGURE.name).toContain("Chukwu");
    expect(CHUKWU_FIGURE.name).toContain("Chineke");
  });

  it("is given NO face and NO figure — the symbol only, as the record holds him", () => {
    expect(CHUKWU_FIGURE.symbolOnly).toBe(true);
    expect(CHUKWU_FIGURE.portrait).toBe(CHUKWU_SYMBOL_SRC);
    expect(CHUKWU_FIGURE.portraitNote).toMatch(/no face/i);
    expect(CHUKWU_FIGURE.line).toMatch(/no temples, no images, and no priesthood/);
    expect(CHUKWU_FIGURE.line).toMatch(/Chi Ukwu/);
    expect(CHUKWU_FIGURE.line).toMatch(/Chi na-eke/);
    expect(CHUKWU_FIGURE.line).toMatch(/name Chukwu first/);
    expect(existsSync(publicPath(CHUKWU_SYMBOL_SRC))).toBe(true);
  });
});

describe("Ala and the Alusi — their domains as the library states them", () => {
  it("seats Ala first among the daily powers: earth, morality, nso Ala", () => {
    const ala = IGBO_ORDER_FIGURES.find((f) => f.id === "ala");
    expect(ala?.domain).toMatch(/earth/i);
    expect(ala?.line).toMatch(/nso Ala/);
    expect(ala?.line).toMatch(/royal python/);
    expect(ala?.portrait).toBe(ALA_PORTRAIT_SRC);
  });

  it("seats the four Alusi with the library's own domains", () => {
    expect(ALUSI_FIGURES.map((f) => f.id)).toEqual(["amadioha", "anyanwu", "idemili", "agwu"]);
    const byId = new Map(ALUSI_FIGURES.map((f) => [f.id, f]));
    expect(byId.get("amadioha")?.line).toMatch(/thunder and lightning/);
    expect(byId.get("amadioha")?.line).toMatch(/invoked in oaths/);
    // The pair (owner correction + design note, 2026-12-14):
    // Amadioha has his OWN avatar — he is not Agamoss renamed
    // — and he carries power equal to Agamoss's, with Agamoss
    // as his help; their combined mode is the surge.
    expect(byId.get("amadioha")?.portrait).not.toBe(AGAMOSS_PORTRAIT_SRC);
    expect(byId.get("amadioha")?.lesson).toMatch(/same power as Agamoss/);
    expect(byId.get("amadioha")?.lesson).toMatch(/stands as his help/);
    expect(byId.get("amadioha")?.lesson).toMatch(/faster than the speed of light/);
    expect(byId.get("amadioha")?.lesson).toMatch(/tenfold/);
    expect(byId.get("anyanwu")?.line).toMatch(/the sun, light and sight/);
    expect(byId.get("idemili")?.line).toMatch(/the waters/);
    expect(byId.get("agwu")?.line).toMatch(/divination/);
    expect(byId.get("agwu")?.line).toMatch(/patron of the dibia/);
    expect(byId.get("amadioha")?.portrait).toBe(AMADIOHA_PORTRAIT_SRC);
    expect(byId.get("anyanwu")?.portrait).toBe(ANYANWU_PORTRAIT_SRC);
    expect(byId.get("idemili")?.portrait).toBe(IDEMILI_PORTRAIT_SRC);
    expect(byId.get("agwu")?.portrait).toBe(AGWU_PORTRAIT_SRC);
  });

  it("seats Ikenga as the library holds him: the right hand, carved and horned", () => {
    expect(IKENGA_FIGURE.line).toMatch(/right hand/);
    expect(IKENGA_FIGURE.line).toMatch(/carved as a horned figure/);
    expect(IKENGA_FIGURE.portrait).toBe(IKENGA_PORTRAIT_SRC);
  });

  it("binds a real portrait file to every figured member of the order", () => {
    for (const figure of IGBO_ORDER_FIGURES) {
      if (figure.portrait) {
        expect(existsSync(publicPath(figure.portrait)), figure.id).toBe(true);
      }
    }
  });
});

describe("the presences — the chi, the ndichie, ofo na ogu", () => {
  it("carries the chi with its proverb, and no invented face", () => {
    expect(CHI_FIGURE.portrait).toBeNull();
    expect(CHI_FIGURE.portraitNote).toMatch(/presence, not a portrait/i);
    expect(CHI_FIGURE.line).toMatch(/Onye kwe, chi ya ekwe/);
    expect(CHI_FIGURE.line).toMatch(/assigned before birth/);
  });

  it("carries the ndichie as a presence — no faces invented for named ancestors", () => {
    expect(NDICHIE_FIGURE.portrait).toBeNull();
    expect(NDICHIE_FIGURE.portraitNote).toMatch(/no faces are invented/i);
    expect(NDICHIE_FIGURE.line).toMatch(/honored dead/);
    expect(NDICHIE_FIGURE.line).toMatch(/mmanwu/);
  });

  it("carries ofo na ogu — truth and innocence", () => {
    expect(OFO_NA_OGU_FIGURE.portrait).toBeNull();
    expect(OFO_NA_OGU_FIGURE.line).toMatch(/sacred staff/);
    expect(OFO_NA_OGU_FIGURE.line).toMatch(/innocence/);
  });

  it("carries the ancestral standing: the alusi imaged by tradition, Chukwu by name alone", () => {
    expect(IGBO_ORDER_STANDING_LINE).toMatch(/imaged by tradition/);
    expect(IGBO_ORDER_STANDING_LINE).toMatch(/Ikenga is by tradition a personal figure/);
    expect(IGBO_ORDER_STANDING_LINE).toMatch(/Chukwu alone is never imaged/);
  });

  it("keeps every proven line proven and the theory labeled theory", () => {
    for (const figure of IGBO_ORDER_FIGURES) {
      expect(figure.standing).toBe("proven");
    }
    expect(IGBO_ORDER_THEORY).toHaveLength(2);
    expect(IGBO_ORDER_THEORY[0]?.heading).toMatch(/Eri/);
    expect(IGBO_ORDER_THEORY[0]?.line).toMatch(/not proven/);
    expect(IGBO_ORDER_THEORY[1]?.line).toMatch(/not sustained/);
  });
});

describe("the study ground — the languages he is to learn", () => {
  it("carries Igbo: 36 letters, the dotted vowels, the tones", () => {
    const text = IGBO_LANGUAGE_POINTS.join("\n");
    expect(text).toMatch(/36 letters/);
    expect(text).toMatch(/Ọnwụ orthography of 1961/);
    expect(text).toMatch(/Niger-Congo/);
    expect(IGBO_ALPHABET_LINE).toContain("ị");
    expect(IGBO_ALPHABET_LINE).toContain("ọ");
    expect(IGBO_ALPHABET_LINE).toContain("ụ");
    expect(text).toMatch(/akwa/);
  });

  it("carries Yoruba beside it, and the staged path with its real courses", () => {
    const text = YORUBA_LANGUAGE_POINTS.join("\n");
    expect(text).toMatch(/three level tones/);
    expect(text).toMatch(/25 letters/);
    expect(YORUBA_LEARNING_STAGES).toHaveLength(6);
    const path = YORUBA_LEARNING_STAGES.map((s) => `${s.stage} ${s.line}`).join("\n");
    expect(path).toMatch(/Yorùbá Yé Mi/);
    expect(path).toMatch(/Schleicher/);
    expect(path).toMatch(/Colloquial Yoruba/);
    expect(YORUBA_TIME_LINE).toMatch(/44 weeks/);
    for (const stage of YORUBA_LEARNING_STAGES) {
      expect(stage.milestone.length).toBeGreaterThan(10);
    }
  });
});

describe("the seat restored — K30, the original form (owner order 2026-12-14 ~19:07 EST, superseding the symbol and shadow forms as the presented figure)", () => {
  it("points every seat asset at the original form's set, mechanisms untouched", () => {
    expect(PRESENCE_POSTER).toBe("/augie-presence/still.webp");
    for (const asset of Object.values(PRESENCE_ASSETS)) {
      // The presented figure is the ORIGINAL form again —
      // its own clips and matted images under
      // /augie-presence/, exactly the road it stood on
      // before the symbol and shadow forms. The seat's
      // presented name is K30 (pinned on the deck).
      expect(asset.video).toMatch(/^\/augie-presence\/.+\.mp4$/);
      expect(asset.image).toMatch(/^\/augie-presence\/matted\/.+\.webp$/);
      expect(existsSync(publicPath(asset.video)), asset.video).toBe(true);
      expect(existsSync(publicPath(asset.image)), asset.image).toBe(true);
    }
    for (const url of SPEAKING_SHEET_URLS) {
      expect(url).toMatch(/^\/augie-presence\/matted\/speaking-sheet-\d\.webp$/);
      expect(existsSync(publicPath(url)), url).toBe(true);
    }
    expect(existsSync(publicPath(SEAT_SYMBOL_SRC))).toBe(true);
  });

  it("keeps the set-aside seat sets whole on disk — unrendered, never deleted", () => {
    for (const kept of [
      "/seat-symbol-presence/still.webp",
      "/seat-symbol-presence/speaking.mp4",
      "/seat-symbol-presence/idle.mp4",
      "/seat-symbol-presence/figure.webp",
      "/seat-shadow-presence/standing.webp",
      "/seat-shadow-presence/figure.webp",
      "/seat-shadow-presence/speaking-sheet-0.webp",
    ]) {
      expect(existsSync(publicPath(kept)), kept).toBe(true);
    }
  });
});
