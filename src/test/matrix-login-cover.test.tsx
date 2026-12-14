import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { matrixColumnCenterX, matrixPlaneColumns } from "@/avatar/matrixWall";
import { MatrixWall } from "@/avatar/MatrixWall";
import { OperatorGate } from "@/avatar/OperatorGate";

/**
 * THE LOGIN'S FULL COVER (owner order 2026-11-29 ~01:15 CST,
 * from his photo of the Parrot screen): on the login page the
 * gold rain fell only at the left and right — the whole middle
 * stood a dark empty field around the name box, an obvious
 * blank spot. The mechanism: each plane's columns are capped
 * by the room's budget (the back plane gets 33) and painted at
 * the fixed 18px cell measure from the plane's left edge, so
 * on a wide screen the drops run out long before the plane's
 * width does and the rest of the canvas stands flat dark.
 * The fix spreads the SAME columns evenly across the plane's
 * whole width — on the login surface only. These pins hold
 * both halves: the login covers, the stage is unchanged.
 */

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(),
}));

vi.mock("@/avatar/operatorAuth.server", () => ({
  getOperatorBootstrapStatus: vi.fn(),
  verifySupabaseOperatorSession: vi.fn(),
  getSupabaseClientConfig: vi.fn(),
}));

vi.mock("@/avatar/doorSecurity.server", () => ({
  getDoorStatus: vi.fn(),
  recordGateNameAttempt: vi.fn(),
  clearDoorStrikesForSession: vi.fn(),
}));

vi.mock("@/avatar/AvatarStage", () => ({
  AvatarStage: () => <div data-testid="avatar-stage" />,
}));

const CELL_PX = 18;
// The Parrot's wide monitor: the back plane stands at 74% of a
// 1920px screen — the width his photo showed dark in the middle.
const BACK_PLANE_PX = Math.floor(1920 * 0.74);
const BACK_COLUMNS = matrixPlaneColumns("back", BACK_PLANE_PX, "owner");

describe("the login's full cover — the column placement", () => {
  it("the standing dress packs at the fixed cell measure — and runs out before the middle of a wide plane", () => {
    expect(matrixColumnCenterX(0, BACK_COLUMNS, BACK_PLANE_PX, CELL_PX, false)).toBe(9);
    expect(matrixColumnCenterX(1, BACK_COLUMNS, BACK_PLANE_PX, CELL_PX, false)).toBe(27);
    // The last of the back plane's budgeted columns still stands
    // in the plane's left half — the gap his photo showed.
    const last = matrixColumnCenterX(BACK_COLUMNS - 1, BACK_COLUMNS, BACK_PLANE_PX, CELL_PX, false);
    expect(last).toBe((BACK_COLUMNS - 1) * CELL_PX + CELL_PX / 2);
    expect(last).toBeLessThan(BACK_PLANE_PX / 2);
  });

  it("full cover spreads the same columns across the plane's whole width — center included", () => {
    const centers = Array.from({ length: BACK_COLUMNS }, (_, column) =>
      matrixColumnCenterX(column, BACK_COLUMNS, BACK_PLANE_PX, CELL_PX, true),
    );
    // Every center stands on the plane, in order, first to last.
    expect(centers[0]).toBeGreaterThan(0);
    expect(centers[centers.length - 1]).toBeLessThan(BACK_PLANE_PX);
    for (let i = 1; i < centers.length; i++) {
      expect(centers[i]).toBeGreaterThan(centers[i - 1]!);
    }
    // The middle third of the plane carries rain — no dark field.
    const middle = centers.filter(
      (x) => x >= BACK_PLANE_PX / 3 && x <= (BACK_PLANE_PX * 2) / 3,
    );
    expect(middle.length).toBeGreaterThan(0);
    // And the last column stands in the plane's right reach.
    expect(centers[centers.length - 1]).toBeGreaterThan(BACK_PLANE_PX * 0.9);
  });

  it("full cover changes placement only — the column count is the budget's, unchanged", () => {
    // 33 for the owner's back plane: floor(84 × 0.4), the
    // performance law's cap, exactly as the standing wall draws.
    expect(BACK_COLUMNS).toBe(33);
  });
});

describe("the login's full cover — the surfaces", () => {
  it("the stage wall carries no full cover — it renders exactly as before", () => {
    const { container } = render(<MatrixWall role="owner" />);
    const wall = container.querySelector(".matrix-wall");
    expect(wall).not.toBeNull();
    expect(wall!.getAttribute("data-full-cover")).toBeNull();
    expect(container.querySelectorAll("canvas")).toHaveLength(5);
  });

  it("a wall told to cover stands marked, with the same five faces", () => {
    const { container } = render(<MatrixWall role="owner" variant="page" fullCover />);
    const wall = container.querySelector(".matrix-wall");
    expect(wall!.getAttribute("data-full-cover")).toBe("true");
    expect(container.querySelectorAll("canvas")).toHaveLength(5);
  });

  it("the gate's door frame stands on a full-cover wall — the login page itself", () => {
    const originalWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", { configurable: true, value: undefined });
    try {
      const html = renderToString(<OperatorGate />);
      expect(html).toContain("login-wall");
      expect(html).toContain('data-full-cover="true"');
    } finally {
      Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
    }
  });

  it("THE GATE WATCHER MEDALLION — REMOVED (owner order 2026-12-14 15:51 CST): the middle thing stands at the gate no more", () => {
    const originalWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", { configurable: true, value: undefined });
    try {
      const html = renderToString(<OperatorGate />);
      // His emblem stands at the gate. The gate's word no
      // longer stands WRITTEN under it (owner order
      // 2026-12-14 16:11 CST — "Rid the text — I wanted it
      // to talk at the gate and listen for reply"): the
      // greeting is spoken on engagement, and no bubble
      // stands on the gate face.
      expect(html).toContain('data-testid="gate-king-emblem"');
      expect(html).toContain("/owner-presence/king-emblem.webp");
      expect(html).not.toContain("The assistant watches this gate, under the name of Chukwu");
      expect(html).not.toContain("gate-speech");
      // The medallion — the black circle with the white
      // mark and red lightning, the AMADIOHA name line,
      // and the "swift judge" subtitle — is gone from
      // the gate entirely, by his order over his own
      // screenshot of the live gate: "Fix that gate —
      // the middle thing, rid of it." This pin supersedes
      // the gate-watcher pin of the same morning.
      // Amadioha's seat everywhere else in the construct
      // stands untouched; this pins the GATE only.
      expect(html).not.toContain('data-testid="gate-amadioha"');
      expect(html).not.toContain('data-igbo-symbol="amadioha"');
      expect(html).not.toContain("AMADIOHA");
      expect(html).not.toContain("Thunder and lightning — the swift judge");
    } finally {
      Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
    }
  });
});
