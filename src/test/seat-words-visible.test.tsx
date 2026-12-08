import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MaatMedallion } from "@/avatar/MaatMedallion";

/**
 * HIS WORDS, VISIBLE + HISTORY BY THE BAR + HER EYES AND HER
 * INITIATIVE (owner live report 2026-12-08, three finds from
 * his own hands on his iPhone, folded into the phone pass):
 *  1. "I tap the mic, speak, and see my words NOWHERE." The
 *     seat-line repair carried HER replies; his own words had
 *     no standing surface — the echo lived in the Command box
 *     that no longer renders. The strip above her bar now
 *     streams the words the ear has heard WHILE he records,
 *     and the line he sent stands in it with her answer.
 *  2. The History key in the top cluster could not be found.
 *     A LABELED History key stands in the strip, close by the
 *     bar, phone-sized — the same ReplyHistoryWindow.
 *  3. Her eyes (the stage camera) and her initiative's
 *     silence stand in the same strip: the camera key with
 *     its live preview and on-air mark while open, and the
 *     speak-up key that silences her suggestions only.
 * A bare render (Khadija's home, the gate) carries no strip:
 * her side and the landing keep none of this.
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

const STRIP_WIRING = {
  onOpenHistory: () => undefined,
  onToggleInitiative: () => undefined,
  onToggleCamera: () => undefined,
};

describe("the strip above her bar — his words stand where he can see them", () => {
  it("while he records, the words heard so far stream into the strip", () => {
    const html = renderSeat({
      ...STRIP_WIRING,
      onToggleVoice: () => undefined,
      voiceListening: true,
      heardLive: "can you hear",
    });
    expect(html).toContain("osiris-medallion__bar-strip");
    expect(html).toContain("can you hear");
    expect(html).toContain("is-heard");
  });

  it("while he records with no words heard yet, the strip says she is listening — no invented words", () => {
    const html = renderSeat({
      ...STRIP_WIRING,
      onToggleVoice: () => undefined,
      voiceListening: true,
      heardLive: "",
    });
    expect(html).toContain("Listening — speak now…");
  });

  it("the line he sent stands in the strip, marked as his, beside her answer", () => {
    const html = renderSeat({ ...STRIP_WIRING, hisLine: "what do you see" });
    expect(html).toContain("osiris-medallion__bar-strip-who");
    expect(html).toContain("what do you see");
  });

  it("a bare render carries no strip — Khadija's side and the gate keep none of this", () => {
    const html = renderSeat();
    expect(html).not.toContain("osiris-medallion__bar-strip");
  });
});

describe("history close by the bar — labeled, where his hand already is", () => {
  it("the strip carries a labeled History key", () => {
    const html = renderSeat({ ...STRIP_WIRING });
    const stripAt = html.indexOf("osiris-medallion__bar-strip");
    const historyAt = html.indexOf("osiris-medallion__bar-strip-history");
    expect(stripAt).toBeGreaterThan(-1);
    expect(historyAt).toBeGreaterThan(stripAt);
    expect(html).toContain('aria-label="History — read back the conversation"');
    expect(html).toContain(">History</span>");
  });

  it("the stage opens the same history from the strip key as from the top cluster", () => {
    expect(stageSource).toContain("onOpenHistory={() => setHistoryOpen(true)}");
    expect(stageSource).toContain("onClick={() => setHistoryOpen(true)}");
  });
});

describe("her eyes and her initiative — the strip's other keys", () => {
  it("the camera key stands closed by default, labeled for his tap", () => {
    const html = renderSeat({ ...STRIP_WIRING });
    expect(html).toContain("osiris-medallion__bar-strip-key");
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("Eyes");
    expect(html).not.toContain("osiris-medallion__bar-camwrap");
  });

  it("while her eyes are open, the strip carries the live preview and the on-air mark", () => {
    const html = renderSeat({ ...STRIP_WIRING, cameraOn: true });
    expect(html).toContain("osiris-medallion__bar-camwrap");
    expect(html).toContain("osiris-medallion__bar-camdot");
    expect(html).toContain("Eyes on");
  });

  it("the initiative key reads as her voice's standing state", () => {
    const open = renderSeat({ ...STRIP_WIRING, initiativeMuted: false });
    expect(open).toContain("Speak up");
    const hushed = renderSeat({ ...STRIP_WIRING, initiativeMuted: true });
    expect(hushed).toContain("Hushed");
  });
});

describe("the stage wiring — ears, eyes, initiative", () => {
  it("the ear's live hearing feeds the strip", () => {
    expect(stageSource).toContain("onHeard: (text: string) => {");
    expect(stageSource).toContain("setHeardLive(text)");
    expect(stageSource).toContain("heardLive={heardLive}");
    expect(stageSource).toContain("hisLine={lastUserMessage ?? undefined}");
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

  it("his sent line re-arms her initiative and clears the live-heard words", () => {
    const headAt = stageSource.indexOf("setSeatLine(null);");
    const rearmAt = stageSource.indexOf("initiativeSpentRef.current = false;");
    expect(headAt).toBeGreaterThan(-1);
    expect(rearmAt).toBeGreaterThan(headAt);
  });

  it("the medallion renders the strip only when the stage wires it", () => {
    expect(medallionSource).toContain("const stripWired = Boolean(onOpenHistory || onToggleCamera || onToggleInitiative);");
    expect(medallionSource).toContain("{barStrip}");
  });
});
