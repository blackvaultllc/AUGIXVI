import { describe, expect, it } from "vitest";
import { MARK_SEGMENT_BITS } from "@/avatar/dnaArea";
import { markSegment, sanitizeMarkSummary } from "@/avatar/dnaMark.server";

/**
 * THE BINARY MARK — CONTAINMENT (owner order 2026-12-14).
 * Pinned here: the read from the core store carries only
 * the mark's shape and a bounded head of the code — never
 * the whole string — and a store that is missing, malformed
 * or not clean binary answers as unread. The mark used
 * here is a fake pattern, not his code.
 */
const FAKE_MARK = "0011".repeat(2000); // 8,000 fake bits
const FAKE_SHA = "a".repeat(64);

function fakeStore() {
  return {
    mark: FAKE_MARK,
    bits: 8000,
    markers: 2000,
    sha256: FAKE_SHA,
    method: "A=00, C=01, G=10, T=11 (test pattern)",
    provenance: "test store",
  };
}

describe("the binary mark read", () => {
  it("carries the shape and only a bounded head of the code", () => {
    const summary = sanitizeMarkSummary(fakeStore());
    expect(summary.read).toBe(true);
    expect(summary.bits).toBe(8000);
    expect(summary.markers).toBe(2000);
    expect(summary.sha256).toBe(FAKE_SHA);
    expect(summary.head).toHaveLength(MARK_SEGMENT_BITS);
    expect(summary.head).toBe(FAKE_MARK.slice(0, MARK_SEGMENT_BITS));
  });

  it("answers unread for a missing or malformed store", () => {
    expect(sanitizeMarkSummary(null).read).toBe(false);
    expect(sanitizeMarkSummary(undefined).read).toBe(false);
    expect(sanitizeMarkSummary({}).read).toBe(false);
    expect(sanitizeMarkSummary({ ...fakeStore(), sha256: "not-a-hash" }).read).toBe(false);
    expect(sanitizeMarkSummary({ ...fakeStore(), bits: 0 }).read).toBe(false);
  });

  it("answers unread when the mark is not clean binary", () => {
    expect(sanitizeMarkSummary({ ...fakeStore(), mark: "0123abcd" }).read).toBe(false);
    expect(sanitizeMarkSummary({ ...fakeStore(), mark: 42 }).read).toBe(false);
  });

  it("serves bounded windows at clamped offsets", () => {
    const first = markSegment(fakeStore(), 0);
    expect(first).toEqual({ read: true, offset: 0, bits: FAKE_MARK.slice(0, MARK_SEGMENT_BITS) });
    const mid = markSegment(fakeStore(), MARK_SEGMENT_BITS);
    expect(mid.offset).toBe(MARK_SEGMENT_BITS);
    expect(mid.bits).toBe(FAKE_MARK.slice(MARK_SEGMENT_BITS, MARK_SEGMENT_BITS * 2));
    // Past the end clamps to the last bit; negative clamps to zero.
    expect(markSegment(fakeStore(), 999999).offset).toBe(FAKE_MARK.length - 1);
    expect(markSegment(fakeStore(), -50).offset).toBe(0);
    expect(markSegment(null, 0).read).toBe(false);
    expect(markSegment({ mark: "xyz" }, 0).read).toBe(false);
  });
});
