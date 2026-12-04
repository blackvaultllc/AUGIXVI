import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OsirisMedallion } from "@/avatar/OsirisMedallion";

/**
 * NO RING AROUND OSIRIS (owner order 2026-12-01 ~07:40 EST —
 * the final word, superseding the plain ring of the morning
 * and the golden ring of ~07:31): nothing stands around
 * Osiris. His face disc stands bare over the binary rain —
 * no ring, no band, no segments of any kind. This file keeps
 * its name from the ring era; it pins the ring's ABSENCE now.
 */
const noop = () => {};

describe("Osiris's medallion — no ring", () => {
  it("no ring of any kind stands around his face", () => {
    const { container } = render(
      <OsirisMedallion
        ready
        avatarState="IDLE"
        voiceListening={false}
        acting={false}
        speaking={false}
        anchored={false}
        onToggleAnchor={noop}
        onResetWindow={noop}
        onOpenMenu={noop}
        onMinimizeWindow={noop}
        teardropOn
        onToggleTeardrop={noop}
        onSelectFace={noop}
        onDirectMessage={noop}
      />,
    );
    // His living face stands — and nothing rings it.
    expect(container.querySelector(".augie-presence")).not.toBeNull();
    expect(container.querySelector(".osiris-medallion .presence-ring")).toBeNull();
    expect(container.querySelector(".osiris-medallion .presence-ring__seg")).toBeNull();
    expect(container.querySelector("[data-golden]")).toBeNull();
  });

  it("his menu carries the Teardrop switch", () => {
    const { container } = render(
      <OsirisMedallion
        ready
        avatarState="IDLE"
        voiceListening={false}
        acting={false}
        speaking={false}
        anchored={false}
        onToggleAnchor={noop}
        onResetWindow={noop}
        onOpenMenu={noop}
        onMinimizeWindow={noop}
        teardropOn={false}
        onToggleTeardrop={noop}
        onSelectFace={noop}
        onDirectMessage={noop}
      />,
    );
    const menuButton = container.querySelector(".osiris-medallion__menu-button");
    expect(menuButton).not.toBeNull();
    fireEvent.click(menuButton as HTMLButtonElement);
    const teardropKey = container.querySelector(".osiris-medallion__key--teardrop");
    expect(teardropKey).not.toBeNull();
    expect(teardropKey!.getAttribute("aria-pressed")).toBe("false");
  });
});
