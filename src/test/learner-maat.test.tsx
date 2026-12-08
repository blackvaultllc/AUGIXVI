import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { learnerCanAccess } from "@/avatar/learner/learnerProfile";
import {
  LEARNER_MAAT_ACTIONS,
  LEARNER_MAAT_BROWSER_PITCH,
  LEARNER_MAAT_BROWSER_RATE,
  LEARNER_MAAT_CLIPS,
  LEARNER_MAAT_PIPER_MODEL,
  LEARNER_MAAT_PITCH_RAISE,
  LEARNER_MAAT_VOICE_FACT,
  learnerMaatAction,
  learnerMaatClip,
} from "@/avatar/learner/learnerMaatVoice";
import { raiseWavPitch } from "@/avatar/wavPitch";
import { LearnerMaatSeat } from "@/avatar/learner/LearnerMaatSeat";

/**
 * MA'AT ON KHADIJA'S SIDE (owner order, voice call 2026-12-08):
 * the original figure on her side gains a young girl's voice, all
 * her playful animations in a tap-to-play row, and her own
 * record-and-send ear. These pins hold the honest shape: the
 * voice is a named synthesized Piper voice raised a fixed step
 * (never claimed as a child's recording), her clips are her own
 * five from /maat-presence-first (the wave woman's set never crosses),
 * her action set was generated from her own figure's still into the
 * same roof, and her two new doorways stand inside her wall while
 * the operator's stay outside.
 */

function tinyWav(frames: number, sampleRate = 22050): Buffer {
  const dataLength = frames * 2;
  const buffer = Buffer.alloc(44 + dataLength);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + dataLength, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(dataLength, 40);
  for (let i = 0; i < frames; i += 1) {
    buffer.writeInt16LE(Math.round(12000 * Math.sin(i / 6)), 44 + i * 2);
  }
  return buffer;
}

describe("her young voice — the honest spec", () => {
  it("names the brightest installed woman's Piper voice, raised one fixed step", () => {
    expect(LEARNER_MAAT_PIPER_MODEL).toBe("en_US-amy-medium");
    expect(LEARNER_MAAT_PITCH_RAISE).toBe(1.25);
    expect(LEARNER_MAAT_VOICE_FACT).toContain("not a recording of a child");
  });

  it("the device fallback settings are young and bright", () => {
    expect(LEARNER_MAAT_BROWSER_PITCH).toBeGreaterThan(1.2);
    expect(LEARNER_MAAT_BROWSER_RATE).toBeGreaterThanOrEqual(1);
  });

  it("raiseWavPitch shortens the line and keeps the header truthful", () => {
    const wav = tinyWav(1000);
    const raised = raiseWavPitch(wav, 1.25);
    expect(raised.length).toBeLessThan(wav.length);
    const dataLength = raised.readUInt32LE(40);
    expect(raised.length).toBe(44 + dataLength);
    expect(raised.readUInt32LE(4)).toBe(36 + dataLength);
    expect(raised.toString("ascii", 0, 4)).toBe("RIFF");
  });

  it("raiseWavPitch passes through what it must not touch", () => {
    const wav = tinyWav(100);
    expect(raiseWavPitch(wav, 1)).toBe(wav);
    expect(raiseWavPitch(wav, 2.5)).toBe(wav);
    const junk = Buffer.from("not a wav at all, just bytes in a row......");
    expect(raiseWavPitch(junk, 1.25)).toBe(junk);
  });
});

describe("her dances — her own five clips, in her words", () => {
  it("carries exactly her five prepared motions from /maat-presence-first", () => {
    expect(LEARNER_MAAT_CLIPS.map((clip) => clip.id)).toEqual([
      "waking",
      "idle",
      "working",
      "making",
      "milestone",
    ]);
    for (const clip of LEARNER_MAAT_CLIPS) {
      expect(clip.src.startsWith("/maat-presence-first/")).toBe(true);
      expect(clip.label.length).toBeGreaterThan(0);
    }
  });

  it("the making clip is her orb-play class motion, labeled in her words", () => {
    const making = learnerMaatClip("making");
    expect(making?.src).toBe("/maat-presence-first/making.webp");
    expect(making?.label).toBe("Making Something");
    expect(learnerMaatClip("wave")).toBeNull();
  });
});

describe("her own actions — generated from her figure, in her words", () => {
  it("carries exactly her five actions, all from /maat-presence-first", () => {
    expect(LEARNER_MAAT_ACTIONS.map((clip) => clip.id)).toEqual([
      "action-wave",
      "action-thumbs-up",
      "action-orb-play",
      "action-music",
      "action-dancing",
    ]);
    for (const clip of LEARNER_MAAT_ACTIONS) {
      expect(clip.src).toBe(`/maat-presence-first/${clip.id}.webp`);
      expect(clip.label.length).toBeGreaterThan(0);
      // an action plays once through, then she rests again
      expect(clip.playMs).toBeGreaterThan(0);
    }
    expect(learnerMaatAction("action-wave")?.label).toBe("Wave");
    // the nod was attempted twice and never passed its checks —
    // it is not seated, and no state clip pretends to be it
    expect(learnerMaatAction("action-nod-yes")).toBeNull();
  });
});

describe("her wall — the new doorways are hers, the operator's stay outside", () => {
  it("admits her maat-say and transcribe doorways", () => {
    expect(learnerCanAccess("/api/learner/maat-say")).toBe(true);
    expect(learnerCanAccess("/api/learner/transcribe")).toBe(true);
  });

  it("still refuses the operator's roads", () => {
    expect(learnerCanAccess("/api/transcribe")).toBe(false);
    expect(learnerCanAccess("/api/say")).toBe(false);
    expect(learnerCanAccess("/avatar")).toBe(false);
  });
});

describe("her seat renders the ear, the dances, and her bubble", () => {
  const html = renderToStaticMarkup(<LearnerMaatSeat />);

  it("stands the big Talk button — tap, talk, tap send", () => {
    expect(html).toContain("Talk to Ma&#x27;at");
    expect(html).toContain("learner-maat-talk__button");
  });

  it("stands all five dance buttons with her labels", () => {
    for (const label of ["Wake Up", "Resting", "Working", "Making Something", "All Done!"]) {
      expect(html).toContain(label);
    }
    expect(html).toContain("learner-maat-dances");
  });

  it("stands her five action buttons beside the dances, in her words", () => {
    for (const label of ["Wave", "Thumbs Up", "Orb", "Music", "Dance"]) {
      expect(html).toContain(label);
    }
    for (const clip of LEARNER_MAAT_ACTIONS) {
      expect(html).toContain(clip.src);
    }
  });

  it("greets her in the bubble and keeps her plate", () => {
    expect(html).toContain("I am Ma&#x27;at");
    expect(html).toContain("Truth · Balance · Order");
  });
});
