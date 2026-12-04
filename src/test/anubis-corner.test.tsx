import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnubisPresence } from "@/avatar/AnubisPresence";

/**
 * THE CORNER MOUNT (owner order 2026-12-01, his second
 * eye-check): at rest Anubis is overwatch only — the corner
 * seat class stands, the recede does not, and his ring there
 * is the PLAIN ring: the portrait and the ring frame, no gold
 * bar segments. The plain ring is his in the standing
 * (called) form too (owner orders 2026-12-01 ~06:03/06:40
 * EST: the gold bars around Anubis are removed, his medallion
 * stays clean, in every mount).
 */
describe("Anubis in his corner — overwatch only", () => {
  it("the corner mount wears the corner seat, never the recede", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} cornerSeat />,
    );
    const root = container.querySelector(".anubis-presence")!;
    expect(root.classList.contains("anubis-presence--corner")).toBe(true);
    expect(root.classList.contains("anubis-presence--receded")).toBe(false);
  });

  it("the corner seat stands at his corner measure (jsdom's 1024 stage)", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} cornerSeat />,
    );
    const root = container.querySelector(".anubis-presence") as HTMLElement;
    // 1.5% of 1024 from the left, 7% of 768 from the top.
    expect(root.style.left).toBe("15px");
    expect(root.style.top).toBe("54px");
  });

  it("the corner ring carries no gold bar segments — the frame stands", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} cornerSeat />,
    );
    expect(container.querySelectorAll(".presence-ring__seg")).toHaveLength(0);
    expect(container.querySelector(".presence-ring__track")).not.toBeNull();
    expect(container.querySelector(".presence-ring")!.getAttribute("data-plain")).toBe("true");
    expect(container.querySelector(".anubis-presence__face")).not.toBeNull();
  });

  it("the standing form's ring is plain too — no gold bar segments in any mount", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} />,
    );
    expect(container.querySelectorAll(".presence-ring__seg")).toHaveLength(0);
    expect(container.querySelector(".presence-ring")!.getAttribute("data-plain")).toBe("true");
    expect(container.querySelector(".presence-ring__track")).not.toBeNull();
    expect(container.querySelector(".anubis-presence--corner")).toBeNull();
  });

  it("even handed the recede signal, the corner form does not recede", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} cornerSeat receded />,
    );
    const root = container.querySelector(".anubis-presence")!;
    expect(root.classList.contains("anubis-presence--receded")).toBe(false);
    expect(root.classList.contains("anubis-presence--corner")).toBe(true);
  });
});
