import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeckBrainPath } from "@/avatar/DeckBrainPath";
import { DeckGateStrip } from "@/avatar/DeckGateStrip";
import { DeckStudyShelf } from "@/avatar/DeckStudyShelf";
import { studyCounts } from "@/avatar/studyArea";

/**
 * THE VISUAL LAYER, RENDERED (owner order 2026-12-14 14:36
 * CST): the brain path stands in the order with the states
 * the deck's readings give it, and a leg touched speaks its
 * fact; the study shelf stands every subject with the study
 * area's own totals, and a subject touched speaks its
 * ground; the gate strip reads through the Gate Log's own
 * verified road — mocked here at that road, as the house
 * mocks its server roads — and states its standing plainly
 * where the record does not answer.
 */

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  clientConfig: vi.fn(),
  getGateLog: vi.fn(),
  getStoplightLog: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mocks.createClient,
}));

vi.mock("@/avatar/operatorAuth.server", () => ({
  getSupabaseClientConfig: mocks.clientConfig,
}));

vi.mock("@/avatar/gateLog.server", () => ({
  getGateLog: mocks.getGateLog,
}));

vi.mock("@/avatar/snapshotStoplight.server", () => ({
  getStoplightLog: mocks.getStoplightLog,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("the brain path — rendered", () => {
  it("stands in the order, the home core live on a connected link", () => {
    const { container } = render(<DeckBrainPath coreStatus="connected" cloudDown={false} />);
    const labels = [...container.querySelectorAll(".office-deck__path-label")].map(
      (el) => el.textContent,
    );
    expect(labels).toEqual([
      "GROQ",
      "GEMINI",
      "OPENROUTER",
      "MISTRAL",
      "NVIDIA",
      "OLLAMA — THE HOME CORE",
      "SIMULATED — THE STAND-IN",
    ]);
    expect(container.textContent).toContain("LIVE");
    expect(container.textContent).toContain("STANDING");
  });

  it("the cloud down and the core unlinked, the stand-in is the last stand", () => {
    const { container } = render(<DeckBrainPath coreStatus="not-configured" cloudDown />);
    expect(container.textContent).toContain("DOWN");
    expect(container.textContent).toContain("NOT LINKED");
    expect(container.textContent).toContain("THE LAST STAND");
  });

  it("a leg touched, its fact from the record stands", () => {
    render(<DeckBrainPath coreStatus="connected" cloudDown={false} />);
    fireEvent.click(screen.getByRole("button", { name: /OLLAMA/ }));
    expect(screen.getByText(/last of the wired legs/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /SIMULATED/ }));
    expect(screen.getByText(/labeled simulated wherever it speaks/)).toBeTruthy();
  });
});

describe("the study shelf — rendered", () => {
  it("carries the study area's own totals and every subject", () => {
    const counts = studyCounts();
    const { container } = render(<DeckStudyShelf />);
    expect(container.textContent).toContain(
      `${counts.subjects} subjects · ${counts.proven} proven`,
    );
    expect(
      container.querySelectorAll(".office-deck__shelf-block").length,
    ).toBe(counts.subjects);
  });

  it("a subject touched, its ground and counts stand", () => {
    render(<DeckStudyShelf />);
    fireEvent.click(screen.getByRole("button", { name: /Defense History/ }));
    const detail = document.querySelector(".office-deck__shelf-detail");
    expect(detail?.textContent).toContain("60 entries — 23 proven · 30 reported · 7 not settled");
    expect(detail?.textContent).toContain("house research record of 2026-12-14");
  });
});

describe("the tiles read whole — the mid-word cut law", () => {
  // DEFECT (the owner's own live screenshot, 2026-12-14):
  // the left status tiles cut their values mid-word —
  // "CORE…", "AT H…", "WAIT…" — and the INTENSITY label
  // wrapped mid-word. The pins: no ellipsis and no nowrap
  // on the tile value anywhere in the dress (it wraps at
  // word boundaries and reads whole), the label never
  // wraps, and the rail sizes its tiles two-up so the
  // words fit — the tiles sized to the words, never the
  // words cut to the tiles.
  const css = readFileSync(
    resolve(process.cwd(), "src/avatar/office-command-deck.css"),
    "utf8",
  );
  const blockOf = (selector: string) => {
    const start = css.indexOf(selector);
    expect(start, selector).toBeGreaterThan(-1);
    return css.slice(start, css.indexOf("}", start));
  };

  it("the tile value carries no ellipsis and no nowrap", () => {
    const value = blockOf(".office-deck__tile-value {");
    expect(value).not.toContain("text-overflow");
    expect(value).not.toContain("nowrap");
    expect(value).toContain("white-space: normal");
  });

  it("the tile label never wraps", () => {
    expect(blockOf(".office-deck__tile-label {")).toContain("white-space: nowrap");
  });

  it("the left rail stands its tiles two-up", () => {
    const rail = blockOf(".office-deck__col--left .office-deck__tiles {");
    expect(rail).toContain("grid-template-columns: repeat(2, minmax(0, 1fr))");
  });
});

describe("the readability floor (owner's eye verdict 2026-12-14 14:45 CST)", () => {
  const css = readFileSync(
    resolve(process.cwd(), "src/avatar/office-command-deck.css"),
    "utf8",
  );
  it("desktop panels: body text at 0.82rem, values at 0.9rem", () => {
    const at = css.indexOf("READABILITY (owner's eye verdict");
    const block = css.slice(at, css.indexOf("@media (max-width: 860px)", at));
    expect(block).toContain(".office-deck__note { font-size: 0.82rem; }");
    expect(block).toContain(".office-deck__row-value { font-size: 0.9rem; }");
    expect(block).toContain(".office-deck__tile-label { font-size: 0.7rem; }");
  });
  it("the phone form reads in its own right: body 0.85rem in the phone block", () => {
    const phone = css.slice(css.lastIndexOf("@media (max-width: 860px)"));
    expect(phone).toContain(".office-deck__note { font-size: 0.85rem;");
    expect(phone).toContain(".office-deck__row-value { font-size: 0.92rem; }");
    expect(phone).toContain(".office-deck__win-stack > .office-deck__panel");
  });
});

describe("the gate strip — rendered", () => {
  beforeEach(() => {
    mocks.clientConfig.mockResolvedValue({
      url: "https://example.supabase.co",
      publishableKey: "publishable",
    });
    mocks.createClient.mockReturnValue({
      auth: {
        getSession: () =>
          Promise.resolve({ data: { session: { access_token: "token" } } }),
      },
    });
  });

  it("no verified session, the strip stands sealed and draws nothing", async () => {
    mocks.createClient.mockReturnValue({
      auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    });
    const { container } = render(<DeckGateStrip />);
    await waitFor(() =>
      expect(container.textContent).toContain("ANSWERS ONLY TO THE OPERATOR"),
    );
    expect(container.querySelectorAll(".office-deck__gate-cell")).toHaveLength(0);
    expect(mocks.getGateLog).not.toHaveBeenCalled();
  });

  it("the log answering, the knocks stand as cells and open on touch", async () => {
    mocks.getGateLog.mockResolvedValue({
      configured: true,
      authorized: true,
      available: true,
      total: 2,
      entries: [
        {
          ts: "2026-12-14T01:00:00Z",
          ip: "10.0.0.1",
          method: "GET",
          path: "/.env",
          userAgent: "probe/1.0",
        },
        {
          ts: "2026-12-14T02:00:00Z",
          ip: "10.0.0.2",
          method: "GET",
          path: "/.git/config",
          userAgent: "probe/1.0",
        },
      ],
    });
    mocks.getStoplightLog.mockResolvedValue({
      authorized: true,
      storageAvailable: true,
      entries: [
        {
          account: "agent@example",
          at: 3000,
          grade: "red",
          reason: "a different face",
          snapshotId: "snap-3000",
          referenceIds: [],
        },
      ],
    });
    const { container } = render(<DeckGateStrip />);
    await waitFor(() =>
      expect(container.querySelectorAll(".office-deck__gate-cell")).toHaveLength(2),
    );
    expect(container.textContent).toContain("KNOCKS ON THE RECORD");
    const cells = container.querySelectorAll(".office-deck__gate-cell");
    fireEvent.click(cells[0]!);
    expect(container.textContent).toContain("GET /.env — from 10.0.0.1");
    fireEvent.click(screen.getByRole("button", { name: /RED · 1/ }));
    expect(container.textContent).toContain("a different face");
  });

  it("a copy with no local log says so, and draws no cells", async () => {
    mocks.getGateLog.mockResolvedValue({
      configured: true,
      authorized: true,
      available: false,
      entries: [],
      total: 0,
    });
    mocks.getStoplightLog.mockResolvedValue({
      authorized: true,
      storageAvailable: false,
      entries: [],
    });
    const { container } = render(<DeckGateStrip />);
    await waitFor(() =>
      expect(container.textContent).toContain("DOES NOT STAND ON THIS COPY"),
    );
    expect(container.querySelectorAll(".office-deck__gate-cell")).toHaveLength(0);
  });
});

describe("the seat in the rain — the CIRCULAR presence (owner orders 2026-12-14 16:09, ~16:24 CST; the form in the circle is K30 per his order ~19:03 EST)", () => {
  const css = readFileSync(
    resolve(process.cwd(), "src/avatar/command-deck-stage.css"),
    "utf8",
  );
  it("the seat carries THE GOLD CIRCLE — restored at his reversal (owner order 2026-12-15 ~00:25 EST, superseding the 2026-12-14 ~21:43 EST removal)", () => {
    // His word: "put the circle back, its better that
    // way." The seat's own rule carries the pre-removal
    // dress whole — the 2px gold border, the 50% round
    // clip, the hidden overflow of the round frame.
    expect(css).toMatch(/\.stage-osiris-center \.osiris-seat-medallion \.augie-presence\s*\{[^}]*border:\s*2px solid/);
    expect(css).toMatch(/\.stage-osiris-center \.osiris-seat-medallion \.augie-presence\s*\{[^}]*border-radius:\s*50%/);
    expect(css).toMatch(/\.stage-osiris-center \.osiris-seat-medallion \.augie-presence\s*\{[^}]*overflow:\s*hidden/);
    expect(css).not.toMatch(/\.stage-osiris-center \.osiris-seat-medallion \.augie-presence\s*\{[^}]*border:\s*none/);
  });
  it("the figure melts on every side — the matted asset's own alpha, no render-layer mask and no black rectangle", () => {
    // The melt rides the asset itself (the K30 matted
    // sheets carry their own alpha falloff, as the
    // original talking figure always did); the old
    // render-layer melt masks stay retired.
    expect(css).not.toMatch(/\.augie-presence__(image|canvas)[^}]*mask-image/);
  });
  it("the FACE OF LIGHT does NOT stand — it belonged to the set-aside shadow form (owner K30 order 2026-12-14 ~19:03 EST supersedes the ~16:29 CST face order)", () => {
    // His words on review: the seat is K30, the original
    // figure. The red eyes, flaming nose, mouth line and
    // staff flare were drawn for the shadow figure's void;
    // on K30's own face they do not stand. The shadow
    // assets stay preserved untouched on disk.
    expect(css).not.toContain(".augie-presence__staff-flare");
    expect(css).not.toContain(".augie-presence__face-");
    expect(css).not.toContain("left: 42.4%");
    expect(css).not.toContain("left: 53.2%");
    expect(css).not.toContain("left: 47.8%");
  });
});
