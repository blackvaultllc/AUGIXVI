import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MaatMedallion } from "@/avatar/MaatMedallion";

/**
 * THE VOICE REPAIR (owner order 2026-12-08 — three faults from
 * his live use of the swapped seat):
 *  1. Voice failed in real use both directions: the only mic
 *     keys lived inside menus whose panel steps the seat
 *     aside, her bubble never read a voice reply (an addressee
 *     gate stood on it), and on his phone the synthesis engine
 *     swallowed her lines. The fix: a RECORD KEY in her own
 *     bar — press, speak, send — driving the stage's one ear,
 *     and her reply standing in her bubble as the seat line.
 *  2. Replies vanished: the bubble read a gated line that
 *     cleared when the conversation turned. The seat line now
 *     stands until HIS next sent line — no timer, no routing
 *     change takes it down.
 *  3. No history within reach: a HISTORY key stands close
 *     by, opening the same transcript the stage keeps. (Its
 *     seat moved by his order 2026-12-09: out of the top
 *     cluster, into her bar row beside the send key.)
 * These pins hold the shape; the rendered production checks
 * (record → send → spoken reply standing in writing, history
 * opening the real record) were run against the built app.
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

describe("the record key in her bar — press, speak, send", () => {
  it("stands at the bar's left end when the stage wires the ear", () => {
    const html = renderSeat({ onToggleVoice: () => undefined });
    expect(html).toContain("osiris-medallion__bar-mic");
    expect(html).toContain('aria-label="Record a voice message"');
    // It rides INSIDE the bar's form row, ahead of the typing line.
    const micAt = html.indexOf("osiris-medallion__bar-mic");
    const inputAt = html.indexOf('id="maat-bar-input"');
    expect(micAt).toBeGreaterThan(-1);
    expect(inputAt).toBeGreaterThan(micAt);
  });

  it("a bare render (Khadija's home) carries no record key", () => {
    const html = renderSeat();
    expect(html).not.toContain("osiris-medallion__bar-mic");
  });

  it("while she records, the key wears the send face", () => {
    const html = renderSeat({ onToggleVoice: () => undefined, voiceListening: true });
    expect(html).toContain("is-recording");
    expect(html).toContain('aria-label="Send the voice message"');
    expect(html).toContain('aria-pressed="true"');
  });

  it("while the clip is on its way, the key stands down", () => {
    const html = renderSeat({ onToggleVoice: () => undefined, earState: "transcribing" });
    expect(html).toContain("is-sending");
    expect(html).toContain('aria-label="Sending your voice message"');
    expect(html).toContain("disabled");
  });
});

describe("the voice-first law — her words are spoken, never shown (owner order 2026-12-09 ~13:05 CST)", () => {
  it("no seat line stands anywhere: the stage keeps no display line for her words", () => {
    // The seat-line state of the bubble law is gone outright —
    // there is nothing left to feed a bubble from.
    expect(stageSource).not.toContain("seatLine");
    expect(stageSource).not.toContain("startupLine");
    // Her medallion is rendered with no line at all.
    expect(stageSource).not.toContain("line={seatLine");
    expect(stageSource).not.toContain('line={addressee === "osiris" ? (lastWords');
  });

  it("every spoken line is recorded under its own speaker — the record is History's", () => {
    const onSpeakAt = stageSource.indexOf("onSpeak: (text, speakerGodId) => {");
    const seatRule = stageSource.slice(onSpeakAt, onSpeakAt + 2400);
    // THE SPEAKER LAW (2026-12-09) lives in the RECORD now:
    // the line is filed by recordReply, whose own label is
    // the addressee at the reply's moment — a god's line
    // under the god's name, an unaddressed reply under
    // Ma'at's — and nothing is displayed either way.
    expect(seatRule).toContain("recordReply(text);");
    expect(seatRule).toContain("setLastWords(text);");
    expect(seatRule).not.toContain("setSeatLine");
    expect(stageSource).toContain("speaker: addresseeExplicitRef.current");
    expect(stageSource).toContain(": SEAT_SPEAKER_NAME,");
  });

  it("his sent line pops briefly above the bar, then clears — the one text he sees", () => {
    const sendAt = stageSource.indexOf('async (text: string, source: "typed" | "voice" = "typed")');
    expect(stageSource.slice(sendAt, sendAt + 700)).toContain("setSentPop({ text, at: Date.now() })");
    // The pop retires on its short timer; nothing of hers is
    // ever set or cleared by one.
    expect(stageSource).toContain("setSentPop(null), 3200");
    expect(stageSource).toContain('className="maat-sent-pop"');
  });

  it("the ear's own lines are SPOKEN, not shown — a refusal is heard, not silence", () => {
    expect(stageSource).toContain("say(line);");
    expect(stageSource).toContain("say(message);");
    expect(stageSource).toContain("say(handoffLine);");
    expect(stageSource).toContain("Tap the mic again to send.");
    expect(stageSource).not.toContain("setSeatLine(message)");
  });

  it("her speaking face follows the seat channel, not the old addressee gate", () => {
    expect(stageSource).toContain(
      "speaking={(frontGod === null || frontGod === \"anubis\") && !helperGod && state === \"SPEAKING\"}",
    );
  });
});

describe("history, close by", () => {
  it("HISTORY stands in her bar row beside the send key — the top cluster carries none (owner order 2026-12-09)", () => {
    // The top-cluster key of 2026-12-08 stands down by his
    // word: one History, small, by the send key in her bar.
    expect(stageSource).not.toContain("stage-top-bar__history");
    expect(stageSource).toContain('label: "Deck controls"');
    expect(stageSource).toContain("open: () => setHistoryOpen(true)");
    const keyAt = medallionSource.indexOf("osiris-medallion__bar-history");
    expect(keyAt).toBeGreaterThan(-1);
    const key = medallionSource.slice(keyAt - 300, keyAt + 300);
    expect(key).toContain("onClick={onOpenHistory}");
    expect(key).toContain('aria-label="History — read back the conversation"');
  });

  it("the window it opens reads the stage's real transcript — the record the core keeps", () => {
    const windowAt = stageSource.indexOf("<ReplyHistoryWindow");
    const mount = stageSource.slice(windowAt - 120, windowAt + 500);
    expect(mount).toContain("historyOpen &&");
    expect(mount).toContain("entries={transcript}");
    expect(mount).toContain("onClose={() => setHistoryOpen(false)}");
  });
});

describe("the bar record key drives the stage's one ear", () => {
  it("the stage wires the key to the same ear toggle every mic key drives", () => {
    expect(stageSource).toContain("onToggleVoice={() => earRef.current?.toggle()}");
    expect(stageSource).toContain("earState={earState}");
  });

  it("the medallion's record key is a plain button in the bar — never a form submit, never a panel", () => {
    const keyAt = medallionSource.indexOf("osiris-medallion__bar-mic");
    const key = medallionSource.slice(keyAt - 400, keyAt + 200);
    expect(key).toContain('type="button"');
    expect(key).toContain("onClick={onToggleVoice}");
  });
});
