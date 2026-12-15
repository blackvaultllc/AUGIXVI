/**
 * THE NEURAL SAY ROAD'S HANDSHAKE (owner order 2026-12-10):
 * the v2 Sec-MS-GEC token is a custom digest — a SHA-256
 * variant plus a CS64 checksum — and a single wrong constant
 * silently earns a 403 from the endpoint. These vectors were
 * produced by the reference implementation (rany2/edge-tts's
 * drm.py, run unmodified) for fixed timestamps; the port in
 * edgeTts.server.ts must reproduce them byte for byte. The
 * voice map pins the owner's ask: Osiris in the deep calm
 * British neural voice, Ma'at in a natural woman's voice, an
 * unknown name refused.
 */
import { describe, expect, it } from "vitest";
import {
  buildEdgeSsml,
  edgeVoiceForGod,
  generateSecMsGec,
} from "@/avatar/edgeTts.server";

describe("the v2 Sec-MS-GEC token — reference vectors", () => {
  const vectors: Array<[number, string]> = [
    [1797000000, "3298E4C826B51F7F-28F0607C4078688F95820B34B8BC8919F9CC126FF56D4A86C3076F6D54CDE289"],
    [1797000123, "3298E4C826B51F7F-28F0607C4078688F95820B34B8BC8919F9CC126FF56D4A86C3076F6D54CDE289"],
    [1797012345, "643F89CFD47C8A15-B005B957A8C8EDFC0BBBD1DB56AD5119F740CE6AD1ACCA47E95D80A3D073ABC2"],
    [1765392000, "0505BF06FD2D7ECE-2776B7B33A0F9B04130695F193FB14BC618C3C44A595C966115E7CF2CCEC94D0"],
  ];

  it("reproduces the reference implementation byte for byte", () => {
    for (const [ts, expected] of vectors) {
      expect(generateSecMsGec(ts)).toBe(expected);
    }
  });

  it("one token stands for the whole five-minute window", () => {
    expect(generateSecMsGec(1797000000)).toBe(generateSecMsGec(1797000299));
    expect(generateSecMsGec(1797000300)).not.toBe(generateSecMsGec(1797000000));
  });
});

describe("the neural voice map — the Voice Lab's shape on the new road", () => {
  it("Osiris speaks in Ryan — the deep, calm British neural voice", () => {
    const choice = edgeVoiceForGod("osiris");
    expect(choice?.voice).toBe("en-GB-RyanNeural");
    expect(choice?.label).toBe("Ryan");
    // NATURAL PITCH (owner order 2026-12-15 — the seat voice
    // fix): the lab's pitchFactor belongs to the Piper road;
    // the neural road speaks every cast voice unshifted.
    expect(choice?.pitchPercent).toBe(0);
    expect(choice?.factLine).toContain("Osiris");
    expect(choice?.factLine).toContain("neural");
  });

  it("Ma'at speaks in Aria — a natural woman's neural voice", () => {
    const choice = edgeVoiceForGod("maat");
    expect(choice?.voice).toBe("en-US-AriaNeural");
    expect(choice?.label).toBe("Aria");
    expect(choice?.pitchPercent).toBe(0);
  });

  it("a goddess takes a woman's neural voice; the other gods take the calm man's", () => {
    expect(edgeVoiceForGod("naunet")?.voice).toBe("en-GB-SoniaNeural");
    expect(edgeVoiceForGod("horus")?.voice).toBe("en-US-ChristopherNeural");
    expect(edgeVoiceForGod("anubis")?.voice).toBe("en-US-ChristopherNeural");
    // Anubis's lab shift (0.88) stays on the Piper road; on
    // the neural road Christopher speaks at his natural pitch
    // (2026-12-15 — the −12% shift was the robotic read).
    expect(edgeVoiceForGod("anubis")?.pitchPercent).toBe(0);
  });

  it("a name no voice stands for is refused — null, never a guess", () => {
    expect(edgeVoiceForGod("zeus")).toBeNull();
  });

  it("the SSML carries the chosen voice, his natural pitch, and the line escaped", () => {
    const ssml = buildEdgeSsml('Zero — "rise" & <stand>.', edgeVoiceForGod("osiris")!);
    expect(ssml).toContain('<voice name="en-GB-RyanNeural">');
    // Natural pitch on the neural road (2026-12-15 seat voice fix).
    expect(ssml).toContain('pitch="+0%"');
    expect(ssml).toContain("&quot;rise&quot; &amp; &lt;stand&gt;.");
  });
});
