import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AugiePresence } from "@/avatar/AugiePresence";
import { OSIRIS_EYE_CENTERS, osirisEyeMode } from "@/avatar/osirisEyes";

/**
 * OSIRIS'S EYE EFFECTS (owner order 2026-12-01): deep super
 * red in battle/ready mode; matrix rain inside his eyes while
 * he processes; normal state untouched. The displays stand on
 * his grounded pupil centers — inside the eye, nowhere else.
 */
describe("Osiris's eye effects — the law", () => {
  it("battle outranks processing; processing outranks normal", () => {
    expect(osirisEyeMode({ battleReady: true, processing: true })).toBe("battle");
    expect(osirisEyeMode({ battleReady: true, processing: false })).toBe("battle");
    expect(osirisEyeMode({ battleReady: false, processing: true })).toBe("processing");
    expect(osirisEyeMode({ battleReady: false, processing: false })).toBe("normal");
  });

  it("the displays stand on his grounded pupils", () => {
    expect(OSIRIS_EYE_CENTERS.left).toEqual({ x: 41.5, y: 45.2 });
    expect(OSIRIS_EYE_CENTERS.right).toEqual({ x: 58.4, y: 45.2 });
  });
});

describe("Osiris's eye effects — the face", () => {
  it("processing rains inside both eyes", () => {
    const { container } = render(
      <AugiePresence ready avatarState="THINKING" voiceListening={false} acting eyeEffects />,
    );
    const fx = container.querySelector(".osiris-eye-fx");
    expect(fx).not.toBeNull();
    expect(fx!.getAttribute("data-eye-mode")).toBe("processing");
    expect(container.querySelectorAll(".osiris-eye-fx__rain")).toHaveLength(2);
    expect(container.querySelectorAll(".osiris-eye-fx__glow")).toHaveLength(0);
  });

  it("battle mode burns deep red in both eyes", () => {
    const { container } = render(
      <AugiePresence
        ready
        avatarState="THINKING"
        voiceListening={false}
        acting
        eyeEffects
        battleReady
      />,
    );
    expect(container.querySelector(".osiris-eye-fx")!.getAttribute("data-eye-mode")).toBe("battle");
    expect(container.querySelectorAll(".osiris-eye-fx__glow")).toHaveLength(2);
    expect(container.querySelectorAll(".osiris-eye-fx__rain")).toHaveLength(0);
  });

  it("at rest his eyes are his own — no effect stands", () => {
    const { container } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} eyeEffects />,
    );
    expect(container.querySelector(".osiris-eye-fx")).toBeNull();
  });

  it("without the medallion's word, no effect ever stands", () => {
    const { container } = render(
      <AugiePresence ready avatarState="THINKING" voiceListening={false} acting battleReady />,
    );
    expect(container.querySelector(".osiris-eye-fx")).toBeNull();
  });
});
