import { describe, expect, it, vi } from "vitest";
import {
  BrowserRecognitionEar,
  recognitionErrorMessage,
  type RecognitionLike,
} from "@/avatar/browserEar";
import type { EarEvents } from "@/avatar/localEar";

/**
 * The device ear's contract (owner voice defect, 2026-12-08): on a
 * surface where the home speech service does not live, the browser's
 * own recognition is the honest fallback — real words in, every
 * failure in words out, and the voiceprint gate stays shut because
 * this ear has no clip to check.
 */

class FakeRecognition implements RecognitionLike {
  lang = "";
  interimResults = false;
  continuous = false;
  maxAlternatives = 1;
  onresult: RecognitionLike["onresult"] = null;
  onerror: RecognitionLike["onerror"] = null;
  onend: RecognitionLike["onend"] = null;
  start = vi.fn(() => undefined);
  stop = vi.fn(() => {
    this.onend?.();
  });
  abort = vi.fn(() => undefined);

  emitResult(transcript: string, isFinal = true) {
    const result = Object.assign([{ transcript }], { isFinal }) as unknown as ArrayLike<
      { transcript: string }
    > & { isFinal?: boolean };
    this.onresult?.({ results: [result] as unknown as ArrayLike<typeof result> });
  }
  /** A cumulative result list, as a continuous engine reports it:
   *  every segment of the session so far, in order. */
  emitSegments(segments: { transcript: string; isFinal: boolean }[]) {
    const results = segments.map(
      (segment) =>
        Object.assign([{ transcript: segment.transcript }], {
          isFinal: segment.isFinal,
        }) as unknown as ArrayLike<{ transcript: string }> & { isFinal?: boolean },
    );
    this.onresult?.({ results: results as unknown as ArrayLike<(typeof results)[number]> });
  }
  emitError(error: string) {
    this.onerror?.({ error });
  }
  emitEnd() {
    this.onend?.();
  }
}

function makeHarness() {
  const events: EarEvents & {
    transcripts: string[];
    errors: string[];
    states: string[];
    rejections: { reason: string; score: number | null }[];
  } = {
    transcripts: [],
    errors: [],
    states: [],
    rejections: [],
    onTranscript: (text) => events.transcripts.push(text),
    onError: (message) => events.errors.push(message),
    onState: (state) => events.states.push(state),
    onVoiceRejected: (rejection) => events.rejections.push(rejection),
  };
  const recognition = new FakeRecognition();
  const ear = new BrowserRecognitionEar(events, {
    createRecognition: () => recognition,
  });
  return { ear, events, recognition };
}

describe("device ear", () => {
  it("delivers the device's own words as a transcript", async () => {
    const { ear, events, recognition } = makeHarness();
    await ear.start();
    expect(ear.currentState).toBe("listening");
    expect(recognition.start).toHaveBeenCalled();
    // CONTINUOUS (owner refinement, 2026-12-08): the engine is
    // asked to keep listening across his pauses — a settled
    // segment is a pause survived, not the end of his turn.
    expect(recognition.continuous).toBe(true);
    recognition.emitResult("Osiris, open the cube.");
    expect(events.transcripts).toEqual([]);
    expect(ear.currentState).toBe("listening");
    recognition.emitEnd();
    expect(events.transcripts).toEqual(["Osiris, open the cube."]);
    expect(ear.currentState).toBe("idle");
  });

  it("holds his words across a mid-thought pause and delivers them together", async () => {
    const { ear, events, recognition } = makeHarness();
    await ear.start();
    // First stretch settles final — a pause, not an ending.
    recognition.emitSegments([{ transcript: "Ma'at, can you hear me", isFinal: true }]);
    expect(events.transcripts).toEqual([]);
    expect(ear.currentState).toBe("listening");
    // He keeps talking after the pause; the engine's list grows.
    recognition.emitSegments([
      { transcript: "Ma'at, can you hear me", isFinal: true },
      { transcript: "I am still talking", isFinal: true },
    ]);
    ear.stop(); // his send — the fake fires onend, as the real engine does
    expect(events.transcripts).toEqual(["Ma'at, can you hear me I am still talking"]);
    expect(events.errors).toEqual([]);
  });

  it("a manual stop delivers the words heard so far", async () => {
    const { ear, events, recognition } = makeHarness();
    await ear.start();
    recognition.emitResult("Osiris, open", false);
    ear.stop(); // the fake fires onend, as the real engine does
    expect(events.transcripts).toEqual(["Osiris, open"]);
    expect(events.errors).toEqual([]);
  });

  it("an engine that ends with no words says so — never silence", async () => {
    const { ear, events, recognition } = makeHarness();
    await ear.start();
    recognition.emitEnd();
    expect(events.transcripts).toEqual([]);
    expect(events.errors[0]).toContain("didn't hear anything");
    expect(ear.currentState).toBe("error");
  });

  it("names a denied permission in words", async () => {
    const { ear, events, recognition } = makeHarness();
    await ear.start();
    recognition.emitError("not-allowed");
    expect(events.errors[0]).toContain("was not allowed");
  });

  it("fails closed while the voiceprint gate is installed — no clip, no listening", async () => {
    const { ear, events, recognition } = makeHarness();
    ear.setVoiceVerifier(async () => ({ match: true, score: 1 }));
    await ear.start();
    expect(recognition.start).not.toHaveBeenCalled();
    expect(events.rejections).toEqual([{ reason: "unavailable", score: null }]);
    expect(events.transcripts).toEqual([]);
  });

  it("never fabricates a microphone level", async () => {
    const { ear, recognition } = makeHarness();
    const levels: number[] = [];
    ear.subscribeLevel((level) => levels.push(level));
    await ear.start();
    recognition.emitResult("Osiris.");
    recognition.emitEnd();
    // The only level this ear may ever report is the true 0 of a
    // closed mic — it has no meter, so it shows none.
    expect(levels.every((level) => level === 0)).toBe(true);
    expect(levels.length).toBeGreaterThan(0);
  });
});

describe("recognition error wording", () => {
  it("names the common failures plainly", () => {
    expect(recognitionErrorMessage("audio-capture")).toContain("no microphone was found");
    expect(recognitionErrorMessage("network")).toContain("could not be reached");
    expect(recognitionErrorMessage("no-speech")).toContain("didn't hear anything");
  });
});
