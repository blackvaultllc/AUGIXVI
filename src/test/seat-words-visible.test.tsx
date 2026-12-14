import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MaatMedallion } from "@/avatar/MaatMedallion";

/**
 * HIS WORDS, VISIBLE — INSIDE THE BAR; THE STRIP IS GONE
 * (owner order 2026-12-09, his desktop screenshot + voice
 * call, superseding the strip law of 2026-12-08):
 *  1. THE WORDS STRIP BOX GOES. The standing container
 *     above the bar ("Your words stand here as you speak
 *     them.") must not exist — no standing box, no idle
 *     placeholder, on any surface. While he records, his
 *     words show INSIDE the bar itself, in the message
 *     field's place; after he sends, his line stands in
 *     the conversation's record (the History window) and
 *     her answer stands in her bubble, as before.
 *  2. THE KEYS STAND IN THE BAR ROW (PC and phone alike):
 *     mic, field, Eyes, History (small, beside send), send.
 *     The top cluster's History key stands down — one
 *     History, by the send key. Speak up takes his
 *     fallback: a labeled switch in the three-lines menu,
 *     beside her ability switches (the row would crowd
 *     the field on the phone with all three keys).
 *  3. While her eyes are open, the small live preview
 *     rides just above the bar's right end — it exists
 *     only while the camera stands open.
 * A bare render (Khadija's home, the gate) carries none of
 * the bar keys: her side and the landing keep none of this.
 */

const stageSource = readFileSync(path.join(process.cwd(), "src/avatar/AvatarStage.tsx"), "utf8");
const medallionSource = readFileSync(
  path.join(process.cwd(), "src/avatar/MaatMedallion.tsx"),
  "utf8",
);

function renderSeat(extra: Partial<Parameters<typeof MaatMedallion>[0]> = {}) {
  return renderToStaticMarkup(
    <MaatMedallion
      ready
      avatarState="IDLE"
      voiceListening={false}
      acting={false}
      speaking={false}
      anchored={false}
      onToggleAnchor={() => undefined}
      onResetWindow={() => undefined}
      onOpenMenu={() => undefined}
      onMinimizeWindow={() => undefined}
      onSelectFace={() => undefined}
      onDirectMessage={() => undefined}
      {...extra}
    />,
  );
}

const BAR_WIRING = {
  onOpenHistory: () => undefined,
  onToggleInitiative: () => undefined,
  onToggleCamera: () => undefined,
};

describe("the strip is gone — no standing container, no placeholder", () => {
  it("a wired idle render carries no strip and no placeholder sentence", () => {
    const html = renderSeat({ ...BAR_WIRING });
    expect(html).not.toContain("bar-strip");
    expect(html).not.toContain("Your words stand here as you speak them.");
  });

  it("the medallion source carries no strip at all anymore", () => {
    expect(medallionSource).not.toContain("bar-strip");
    expect(medallionSource).not.toContain("Your words stand here as you speak them.");
    expect(medallionSource).not.toContain("hisLine");
  });

  it("a bare render carries no bar keys — Khadija's side and the gate keep none of this", () => {
    const html = renderSeat();
    expect(html).not.toContain("osiris-medallion__bar-key");
    expect(html).not.toContain("osiris-medallion__bar-history");
  });
});

describe("his words stand inside the bar while he records", () => {
  it("the words heard so far stand in the bar, in the field's place", () => {
    const html = renderSeat({
      ...BAR_WIRING,
      onToggleVoice: () => undefined,
      voiceListening: true,
      heardLive: "can you hear",
    });
    expect(html).toContain("osiris-medallion__bar-heard");
    expect(html).toContain("can you hear");
    expect(html).toContain("is-heard");
    // The typing field stands down while the hearing stands.
    expect(html).not.toContain("osiris-medallion__bar-input");
  });

  it("while he records with no words heard yet, the bar says she is listening — no invented words", () => {
    const html = renderSeat({
      ...BAR_WIRING,
      onToggleVoice: () => undefined,
      voiceListening: true,
      heardLive: "",
    });
    expect(html).toContain("Listening — speak now…");
  });

  it("at rest the typing field stands in the bar — no heard-words surface", () => {
    const html = renderSeat({ ...BAR_WIRING });
    expect(html).toContain("osiris-medallion__bar-input");
    expect(html).not.toContain("osiris-medallion__bar-heard");
  });
});

describe("the keys stand in the bar row — History small, beside send", () => {
  it("the bar row runs: field, Eyes, History, send — in his order", () => {
    const html = renderSeat({ ...BAR_WIRING });
    const inputAt = html.indexOf("osiris-medallion__bar-input");
    const eyesAt = html.indexOf("osiris-medallion__bar-key");
    const historyAt = html.indexOf("osiris-medallion__bar-history");
    const sendAt = html.indexOf("osiris-medallion__bar-send");
    expect(inputAt).toBeGreaterThan(-1);
    expect(eyesAt).toBeGreaterThan(inputAt);
    expect(historyAt).toBeGreaterThan(eyesAt);
    expect(sendAt).toBeGreaterThan(historyAt);
    expect(html).toContain('aria-label="History — read back the conversation"');
    expect(html).toContain(">History</span>");
  });

  it("the stage opens the same history from the bar key — and the top cluster carries none", () => {
    expect(stageSource).toContain('label: "Deck controls"');
    expect(stageSource).toContain("open: () => setHistoryOpen(true)");
    expect(stageSource).not.toContain("stage-top-bar__history");
  });

  it("Speak up is NOT in the bar row — it stands in the menu as a labeled switch", () => {
    const html = renderSeat({ ...BAR_WIRING });
    const formAt = html.indexOf("osiris-medallion__bar-form");
    const formEnd = html.indexOf("</form>", formAt);
    expect(html.slice(formAt, formEnd)).not.toContain("Speak up");
    const menu = renderSeat({ ...BAR_WIRING, toolsOpen: true });
    expect(menu).toContain("Speak up — her suggestions");
  });
});

describe("her eyes — the bar row key and the preview above the bar", () => {
  it("the camera key stands closed by default, labeled for his tap", () => {
    const html = renderSeat({ ...BAR_WIRING });
    expect(html).toContain("osiris-medallion__bar-key");
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("Eyes");
    expect(html).not.toContain("osiris-medallion__bar-camwrap");
  });

  it("while her eyes are open, the preview and the on-air mark stand above the bar", () => {
    const html = renderSeat({ ...BAR_WIRING, cameraOn: true });
    expect(html).toContain("osiris-medallion__bar-camwrap");
    expect(html).toContain("osiris-medallion__bar-camdot");
    expect(html).toContain("Eyes on");
  });

  it("the initiative switch reads as her voice's standing state", () => {
    const open = renderSeat({ ...BAR_WIRING, toolsOpen: true, initiativeMuted: false });
    expect(open).toContain("Speak up — her suggestions");
    expect(open).toContain(">On</span>");
    const hushed = renderSeat({ ...BAR_WIRING, toolsOpen: true, initiativeMuted: true });
    expect(hushed).toContain("Hushed");
  });
});

describe("the stage wiring — ears, eyes, initiative", () => {
  it("the ear's live hearing feeds the bar", () => {
    expect(stageSource).toContain("onHeard: (text: string) => {");
    expect(stageSource).toContain("setHeardLive(text)");
    expect(stageSource).toContain("heardLive={heardLive}");
    expect(stageSource).not.toContain("hisLine={");
  });

  it("'what do you see' is answered from her eyes ahead of the sensor branch while the camera stands open", () => {
    const eyesAt = stageSource.indexOf("stageCamRef.current?.on && isCameraVisionRequest(commandText)");
    const sensorsAt = stageSource.indexOf("const roomAnalyze = parseRoomAnalyzeRequest(commandText);");
    expect(eyesAt).toBeGreaterThan(-1);
    expect(sensorsAt).toBeGreaterThan(eyesAt);
    expect(stageSource).toContain("describeThroughHerEyes()");
  });

  it("suggestions are offered to her seat before the record-only road", () => {
    expect(stageSource).toContain("deliverSuggestionRef.current(line)");
    expect(stageSource).toContain("deliverSuggestionRef.current(report)");
    // The gate itself is the pure module — the stage never
    // re-decides it inline.
    expect(stageSource).toContain("initiativeVerdict({");
  });

  it("his sent line pops above the bar and re-arms her initiative", () => {
    // Under the voice-first law (2026-12-09 ~13:05 CST) his
    // sent line is the one text that shows: it pops at the
    // head of the send, and her initiative re-arms after it.
    const headAt = stageSource.indexOf("setSentPop({ text, at: Date.now() });");
    const rearmAt = stageSource.indexOf("initiativeSpentRef.current = false;");
    expect(headAt).toBeGreaterThan(-1);
    expect(rearmAt).toBeGreaterThan(headAt);
  });
});
