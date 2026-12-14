/**
 * THE BEASTS OF ORDER — seating integrity (owner order,
 * voice call 2026-12-09 ~13:20 CST). The beasts stand in the
 * Hall only if the hard law holds: every beast carries a
 * picture, the record of it, and a non-empty ability set drawn
 * ONLY from the system's real inventory — no invented ability,
 * offense only inside Protocol X under its gate — and Apep,
 * the enemy, is never seated among them.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BEASTS_OF_ORDER,
  PROTOCOL_X_GATE_LINE,
  SYSTEM_ABILITY_INVENTORY,
  abilitiesForBeast,
  abilityById,
  beastById,
  beastCallAnswer,
  beastCallTarget,
} from "@/avatar/beasts";
import { DEFENSE_COUNTER_CLASSES } from "@/avatar/defenseRegister";

describe("the beasts — the seven, in their order", () => {
  it("seats exactly the seven named to the Captain — none invented, none dropped", () => {
    expect(BEASTS_OF_ORDER.map((beast) => beast.id)).toEqual([
      "ammit",
      "mehen",
      "uraeus",
      "sphinx",
      "taweret",
      "bes",
      "serpopards",
    ]);
  });

  it("does NOT seat Apep — the enemy holds no place among the beasts", () => {
    for (const beast of BEASTS_OF_ORDER) {
      expect(beast.id).not.toMatch(/apep|apophis/i);
      expect(beast.name).not.toMatch(/apep|apophis/i);
      expect(beast.callNames.join(" ")).not.toMatch(/apep|apophis/i);
      expect(beast.portrait).not.toMatch(/apep|apophis/i);
    }
    expect(beastCallTarget("call Apep")).toBeNull();
    expect(beastCallTarget("apep")).toBeNull();
  });

  it("carries no number — the beasts stand outside the Hall's numbering", () => {
    for (const beast of BEASTS_OF_ORDER) {
      expect("number" in beast).toBe(false);
    }
  });
});

describe("every beast — picture, record, post", () => {
  it("has a portrait, and the portrait file stands in the app", () => {
    for (const beast of BEASTS_OF_ORDER) {
      expect(beast.portrait).toMatch(/^\/[a-z-]+-presence\/face\.webp$/);
      const onDisk = resolve(process.cwd(), `public${beast.portrait}`);
      expect(existsSync(onDisk), `${beast.name} portrait at ${beast.portrait}`).toBe(true);
    }
  });

  it("carries the record of it — a record block with its source, and its post by his order", () => {
    for (const beast of BEASTS_OF_ORDER) {
      const record = beast.blocks.find((block) => block.layer === "record");
      expect(record, `${beast.name} record block`).toBeDefined();
      expect(record!.paragraphs.join(" ").length).toBeGreaterThan(200);
      expect(record!.source).toContain("Wilkinson");
      const post = beast.blocks.find((block) => block.layer === "captains-order");
      expect(post, `${beast.name} post block`).toBeDefined();
      expect(post!.heading).toMatch(/post in this house/i);
      expect(beast.post.length).toBeGreaterThan(5);
      expect(beast.subtitle.length).toBeGreaterThan(10);
    }
  });

  it("keeps each beast's own attributes straight", () => {
    const recordOf = (id: string) =>
      beastById(id)!
        .blocks.find((block) => block.layer === "record")!
        .paragraphs.join(" ");
    expect(recordOf("ammit")).toMatch(/crocodile/);
    expect(recordOf("ammit")).toMatch(/feather of Ma'at/);
    expect(recordOf("ammit")).toMatch(/spell 125/);
    expect(recordOf("mehen")).toMatch(/Coiled One/);
    expect(recordOf("mehen")).toMatch(/boat of Ra|Ra's boat/);
    expect(recordOf("uraeus")).toMatch(/Wadjet/);
    expect(recordOf("uraeus")).toMatch(/spits fire/);
    expect(recordOf("sphinx")).toMatch(/Giza/);
    expect(recordOf("sphinx")).toMatch(/guardian/);
    expect(recordOf("taweret")).toMatch(/childbirth/);
    expect(recordOf("taweret")).toMatch(/sa, the sign of protection/);
    expect(recordOf("bes")).toMatch(/childbirth/);
    expect(recordOf("bes")).toMatch(/no temples of his own/);
    expect(recordOf("serpopards")).toMatch(/Narmer Palette/);
    expect(recordOf("serpopards")).toMatch(/leash/);
  });
});

describe("the ability inventory — the system's own, enumerated", () => {
  it("has unique ids and an honest home for every ability", () => {
    const ids = SYSTEM_ABILITY_INVENTORY.map((ability) => ability.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const ability of SYSTEM_ABILITY_INVENTORY) {
      expect(ability.name.length).toBeGreaterThan(5);
      expect(ability.line.length).toBeGreaterThan(40);
      expect(ability.home.length).toBeGreaterThan(10);
      expect(["defense", "offense"]).toContain(ability.kind);
    }
  });

  it("names the systems the Captain was told of — register, watch, gate, stoplight, Juggernaut, SIS, challenge, Protocol X", () => {
    const ids = SYSTEM_ABILITY_INVENTORY.map((ability) => ability.id);
    for (const expected of [
      "montu-register",
      "montu-counter-classes",
      "sweep-watch-burst",
      "credential-hunt-watch",
      "slow-probe-watch",
      "campaign-detection",
      "gate-watch",
      "snapshot-stoplight",
      "owner-breach-challenge",
      "juggernaut",
      "sis-serpent-watch",
      "protocol-x-offense",
    ]) {
      expect(ids).toContain(expected);
    }
  });

  it("carries Montu's real counter classes — the register's eleven", () => {
    expect(DEFENSE_COUNTER_CLASSES).toHaveLength(11);
    const counters = abilityById("montu-counter-classes");
    expect(counters?.line).toMatch(/eleven/);
    expect(counters?.home).toContain("DEFENSE_COUNTER_CLASSES");
  });

  it("gates ALL offense under Protocol X — there is no other offense entry", () => {
    const offense = SYSTEM_ABILITY_INVENTORY.filter((ability) => ability.kind === "offense");
    expect(offense.length).toBeGreaterThan(0);
    for (const ability of offense) {
      expect(ability.protocolX).toBe(true);
      expect(ability.line).toContain("Protocol X");
    }
    expect(PROTOCOL_X_GATE_LINE).toMatch(/dire emergency only/);
    // The seat above Agamoss is Amadioha's (the Captain's
    // word, 2026-12-14 ~17:17 CST: the deity of thunder
    // stands over the security) — never Montu's.
    expect(PROTOCOL_X_GATE_LINE).toMatch(/Agamoss tells Amadioha/);
    expect(PROTOCOL_X_GATE_LINE).not.toMatch(/Montu/);
    expect(PROTOCOL_X_GATE_LINE).toMatch(/Ma'at judges in balance/);
  });
});

describe("every beast's ability set — drawn from the inventory only", () => {
  it("is non-empty and every entry resolves against the inventory", () => {
    for (const beast of BEASTS_OF_ORDER) {
      expect(beast.abilities.length, `${beast.name} ability set`).toBeGreaterThan(0);
      for (const id of beast.abilities) {
        expect(abilityById(id), `${beast.name} → ${id}`).toBeDefined();
      }
      expect(abilitiesForBeast(beast)).toHaveLength(beast.abilities.length);
    }
  });

  it("puts the weighing and the final remedy under Ammit, and the gate under the Sphinx", () => {
    expect(beastById("ammit")!.abilities).toContain("snapshot-stoplight");
    expect(beastById("ammit")!.abilities).toContain("juggernaut");
    expect(beastById("sphinx")!.abilities).toContain("gate-watch");
    expect(beastById("taweret")!.post).toMatch(/children/);
    expect(beastById("serpopards")!.abilities).toContain("campaign-detection");
  });

  it("any beast holding offense holds it only through the Protocol X entry", () => {
    for (const beast of BEASTS_OF_ORDER) {
      for (const ability of abilitiesForBeast(beast)) {
        if (ability.kind === "offense") {
          expect(ability.id).toBe("protocol-x-offense");
          expect(ability.protocolX).toBe(true);
        }
      }
    }
  });
});

describe("calling — by name, as the gods are called", () => {
  it("raises a beast on the whole-line call forms", () => {
    expect(beastCallTarget("Ammit")?.id).toBe("ammit");
    expect(beastCallTarget("call Ammit")?.id).toBe("ammit");
    expect(beastCallTarget("summon Mehen")?.id).toBe("mehen");
    expect(beastCallTarget("bring the Uraeus in")?.id).toBe("uraeus");
    expect(beastCallTarget("call the Sphinx")?.id).toBe("sphinx");
    expect(beastCallTarget("Taweret, come here")?.id).toBe("taweret");
    expect(beastCallTarget("get Bes")?.id).toBe("bes");
    expect(beastCallTarget("serpopards report")?.id).toBe("serpopards");
  });

  it("does not raise a beast on ordinary talk about it", () => {
    expect(beastCallTarget("tell me about Ammit")).toBeNull();
    expect(beastCallTarget("the sphinx is at Giza")).toBeNull();
    expect(beastCallTarget("what does Bes protect")).toBeNull();
    expect(beastCallTarget("")).toBeNull();
  });

  it("answers a call with the beast's post and its ability names", () => {
    const ammit = beastById("ammit")!;
    const answer = beastCallAnswer(ammit);
    expect(answer).toContain(ammit.callLine);
    expect(answer).toContain(ammit.post);
    for (const ability of abilitiesForBeast(ammit)) {
      expect(answer).toContain(ability.name);
    }
  });
});

describe("the window and the stage wiring", () => {
  const windowSource = readFileSync(
    resolve(process.cwd(), "src/avatar/DeitiesWindow.tsx"),
    "utf8",
  );
  const stageSource = readFileSync(
    resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
    "utf8",
  );

  it("the beasts stand in the record — the Hall window no longer renders them (unseated 2026-12-14, never deleted)", () => {
    // The presented order is the Igbo order; the beasts'
    // data, abilities, and Protocol X gate stand whole in
    // beasts.ts, kept and unrendered in this window.
    expect(windowSource).not.toContain("BEASTS_OF_ORDER");
    expect(windowSource).toContain("IGBO_ORDER_FIGURES");
    expect(BEASTS_OF_ORDER.length).toBeGreaterThan(0);
    expect(abilitiesForBeast(BEASTS_OF_ORDER[0]!)).toBeTruthy();
  });

  it("wires the call into the stage's command path, beside the god summon", () => {
    expect(stageSource).toContain("beastCallTarget");
    expect(stageSource).toContain("beastCallAnswer");
    expect(stageSource).toContain("setDeitiesOpen(true)");
  });
});
