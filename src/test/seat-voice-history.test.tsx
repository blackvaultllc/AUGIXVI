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

describe("the seat line — her reply stands until he moves on", () => {
  it("the stage keeps a seat line and feeds her bubble from it, not the gated lastWords", () => {
    expect(stageSource).toContain("const [seatLine, setSeatLine] = useState<string | null>(null)");
    expect(stageSource).toContain(
      "line={seatLine ?? (transcript.length === 0 ? (startupLine ?? undefined) : undefined)}",
    );
    // The old gate is gone from her seat.
    expect(stageSource).not.toContain('line={addressee === "osiris" ? (lastWords');
  });

  it("a reply through the seat's own channel sets the seat line; a front god's does not", () => {
    const onSpeakAt = stageSource.indexOf("onSpeak: (text, speakerGodId) => {");
    const seatRule = stageSource.slice(onSpeakAt, onSpeakAt + 2400);
    expect(seatRule).toContain("setSeatLine(text)");
    // THE SPEAKER LAW (2026-12-09): a line spoken AS a god —
    // the explicit speaker onSpeak now carries — never stands
    // in her bubble; only unclaimed lines (her replies) do.
    expect(seatRule).toContain("speakerGodId === undefined");
    // The front at rest is the resident himself (RESTING_FRONT,
    // "anubis") — the seat channel is his exactly then; a null
    // front (a dismissal emptied it) is the same channel.
    expect(seatRule).toContain(
      'frontGodRef.current === null || frontGodRef.current === "anubis"',
    );
    expect(seatRule).toContain("!osirisCalledRef.current");
  });

  it("his next sent line is the only thing that retires the standing reply", () => {
    const sendAt = stageSource.indexOf('async (text: string, source: "typed" | "voice" = "typed")');
    expect(stageSource.slice(sendAt, sendAt + 700)).toContain("setSeatLine(null)");
    // No timer anywhere retires it: the seat line is never
    // cleared from a timeout.
    expect(stageSource).not.toMatch(/setTimeout\([^)]*setSeatLine/s);
  });

  it("the ear's own lines stand in her bubble too — a refusal is seen, not silence", () => {
    expect(stageSource).toContain("setSeatLine(message)");
    expect(stageSource).toContain("setSeatLine(handoffLine)");
    expect(stageSource).toContain("setSeatLine(listeningLine)");
    expect(stageSource).toContain("Tap the mic again to send.");
  });

  it("her speaking face follows the seat channel, not the old addressee gate", () => {
    expect(stageSource).toContain(
      "speaking={!osirisCalled && (frontGod === null || frontGod === \"anubis\") && !helperGod && state === \"SPEAKING\"}",
    );
  });
});

describe("history, close by", () => {
  it("HISTORY stands in her bar row beside the send key — the top cluster carries none (owner order 2026-12-09)", () => {
    // The top-cluster key of 2026-12-08 stands down by his
    // word: one History, small, by the send key in her bar.
    expect(stageSource).not.toContain("stage-top-bar__history");
    expect(stageSource).toContain("onOpenHistory={() => setHistoryOpen(true)}");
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
