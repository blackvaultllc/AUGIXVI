/**
 * THE LIVING EMBLEM (owner order, voice call 2026-12-14
 * ~12:03 CST): at the deck's centre the flat raster stands
 * down and the LAYERED build stands in its place — the
 * same mark in named layers on a transparent ground, the
 * wings on their shoulder pivots, the glow on its own
 * layer, driven by the bridge's measured voice level (the
 * signal the seat's mouth rides), never by a timer alone.
 */
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { OsirisSeatMedallion } from "../avatar/OsirisSeatMedallion";
import { KingEmblem } from "../avatar/KingEmblem";
import { AvatarBridge } from "../avatar/AvatarBridge";

function renderSeatWithEmblem(bridge?: AvatarBridge) {
  return render(
    <OsirisSeatMedallion
      ready
      avatarState="IDLE"
      voiceListening={false}
      acting={false}
      speaking={false}
      anchored={false}
      centerEmblem
      {...(bridge ? { bridge } : {})}
      onToggleAnchor={() => undefined}
      onResetWindow={() => undefined}
      onOpenMenu={() => undefined}
      onMinimizeWindow={() => undefined}
      onSelectFace={() => undefined}
      onDirectMessage={() => undefined}
    />,
  );
}

describe("the living emblem at the seat's centre", () => {
  it("renders the layered build — named groups, transparent ground, no raster", () => {
    const { container } = renderSeatWithEmblem();
    const living = container.querySelector(".king-emblem-living");
    expect(living).toBeTruthy();
    const svg = living?.querySelector("svg");
    expect(svg).toBeTruthy();
    for (const id of ["ring", "wing-left", "wing-right", "sun-glow", "sun", "cube"]) {
      expect(svg?.querySelector(`#${id}`), `layer ${id}`).toBeTruthy();
    }
    // The raster that stood here — the white-ground square —
    // is gone from the seat's face.
    expect(container.querySelector('img[src*="king-emblem.webp"]')).toBeNull();
    expect(container.querySelector(".osiris-medallion__emblem")).toBeNull();
  });

  it("the wings and the glow move on the measured voice level, not a timer", async () => {
    const bridge = new AvatarBridge();
    bridge.setSpeechLevel(0.9);
    const { container } = render(<KingEmblem speaking bridge={bridge} />);
    const wing = container.querySelector("#wing-right") as SVGGElement | null;
    const glow = container.querySelector("#sun-glow") as SVGGElement | null;
    expect(wing).toBeTruthy();
    expect(glow).toBeTruthy();
    // Let the animation loop run on the real level. The loop
    // is frame-driven; on a loaded box the frames land when
    // they land, so the read polls for the settled state
    // (the level is real throughout — nothing here moves
    // without it) instead of trusting one fixed wait.
    const deadline = Date.now() + 5000;
    let opacity = Number(glow?.style.opacity ?? "0");
    while (Date.now() < deadline && !(opacity > 0.5)) {
      await new Promise((r) => setTimeout(r, 40));
      opacity = Number(glow?.style.opacity ?? "0");
    }
    expect(wing?.style.transform ?? "").toContain("rotate(");
    // At a high level the glow stands well above its rest.
    expect(opacity).toBeGreaterThan(0.5);
  });

  it("at rest the glow breathes at its floor and the wings keep their sway", async () => {
    const bridge = new AvatarBridge();
    bridge.setSpeechLevel(0);
    const { container } = render(<KingEmblem speaking={false} bridge={bridge} />);
    const glow = container.querySelector("#sun-glow") as SVGGElement | null;
    await new Promise((r) => setTimeout(r, 120));
    const opacity = Number(glow?.style.opacity ?? "1");
    expect(opacity).toBeGreaterThanOrEqual(0.35);
    expect(opacity).toBeLessThanOrEqual(0.55);
  });
});
