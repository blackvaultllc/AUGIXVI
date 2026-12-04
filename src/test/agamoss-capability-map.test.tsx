import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AgamossCapabilityWindow } from "@/avatar/AgamossCapabilityWindow";
import {
  AGAMOSS_CAN_DO,
  AGAMOSS_CAN_SAY,
  AGAMOSS_CANNOT_DO,
  AGAMOSS_MAP_SECTIONS,
} from "@/avatar/cameras/agamossCapabilityMap";

/**
 * THE AGAMOSS CAPABILITY MAP (owner order 2026-12-04): the
 * standing record inside his command — what Agamoss can say,
 * what it can do, and the negatives LAST. These tests pin the
 * record's honesty: three sections in his order, every row
 * carrying a status, every BLOCKED row carrying its reason in
 * the open, and the window switching sections without a scroll.
 */

describe("agamoss capability map — the record", () => {
  it("stands in his order: say, do, and the negatives last", () => {
    expect(AGAMOSS_MAP_SECTIONS.map((s) => s.id)).toEqual(["say", "do", "cannot"]);
    expect(AGAMOSS_MAP_SECTIONS[2].label).toBe("WHAT IT CANNOT DO");
  });

  it("every say/do row carries a status; every BLOCKED row carries its reason", () => {
    for (const row of [...AGAMOSS_CAN_SAY, ...AGAMOSS_CAN_DO]) {
      expect(["LIVE", "IN BUILD", "BLOCKED"]).toContain(row.status);
      expect(row.name.length).toBeGreaterThan(0);
      expect(row.detail.length).toBeGreaterThan(0);
      if (row.status === "BLOCKED") {
        expect(row.reason, `BLOCKED row "${row.name}" must name its reason`).toBeTruthy();
      }
    }
  });

  it("the negatives are plain and tagged — floodlight door, ONVIF block, no analytics, voice law, unreachable cameras", () => {
    const text = AGAMOSS_CANNOT_DO.map((r) => `${r.name} ${r.detail}`).join("\n");
    expect(text).toMatch(/floodlight/);
    expect(text).toMatch(/ONVIF password/);
    expect(text).toMatch(/analytics/);
    expect(text).toMatch(/any voice but the Captain's/);
    expect(text).toMatch(/Bes/);
    for (const row of AGAMOSS_CANNOT_DO) expect(row.tag.length).toBeGreaterThan(0);
  });

  it("the wake vocabulary on the page is the vocabulary in the system", () => {
    const say = AGAMOSS_CAN_SAY.map((r) => r.name).join("\n");
    expect(say).toContain("Agamoss wake up");
    expect(say).toContain("Agamoss, can you hear me?");
    expect(say).toContain("Bastet awaken");
  });

  it("the truth flip (2026-12-04): the response map and the wake snapshot stand LIVE, nothing stands IN BUILD", () => {
    for (const row of [...AGAMOSS_CAN_SAY, ...AGAMOSS_CAN_DO]) {
      expect(row.status, `row "${row.name}" must no longer read IN BUILD`).not.toBe("IN BUILD");
    }
    const doText = AGAMOSS_CAN_DO.map((r) => `${r.name}:${r.status}`).join("\n");
    expect(doText).toContain("Snapshot on wake:LIVE");
    expect(doText).toContain("Answer from the whole construct:LIVE");
    // Gesture EXECUTION keeps its own BLOCKED rows, reason in the open.
    const attend = AGAMOSS_CAN_DO.find((r) => r.name.startsWith("Attend"));
    const head = AGAMOSS_CAN_DO.find((r) => r.name === "Answer with the head");
    expect(attend?.status).toBe("BLOCKED");
    expect(head?.status).toBe("BLOCKED");
    expect(head?.reason).toMatch(/ONVIF password/);
  });

  it("sleep and going dark stand on the page, LIVE, in both sections", () => {
    const say = AGAMOSS_CAN_SAY.map((r) => `${r.name}:${r.status}`).join("\n");
    expect(say).toContain("Agamoss sleep");
    expect(say).toContain("Agamoss going dark");
    const doRows = AGAMOSS_CAN_DO.filter((r) => /Sleep back|Go dark/.test(r.name));
    expect(doRows.map((r) => r.status)).toEqual(["LIVE", "LIVE"]);
    const darkSay = AGAMOSS_CAN_SAY.find((r) => r.name.includes("going dark"));
    expect(darkSay?.detail).toMatch(/dark chocolate/);
  });
});

describe("agamoss capability map — the window", () => {
  beforeEach(() => {
    localStorage.clear();
    Element.prototype.setPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
  });

  it("opens on WHAT IT CAN SAY and switches to the negatives on the last tab", () => {
    render(<AgamossCapabilityWindow onClose={vi.fn()} />);
    expect(screen.getByText(/One name over every camera/)).toBeTruthy();
    expect(screen.getByText(/“Agamoss, I need your help”/)).toBeTruthy();
    expect(screen.queryByText(/Drive the bedroom unit's floodlight/)).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: "WHAT IT CAN DO" }));
    expect(screen.getByText(/Take commands from his voice only/)).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "WHAT IT CANNOT DO" }));
    expect(screen.getByText(/Drive the bedroom unit's floodlight/)).toBeTruthy();
    expect(screen.getByText(/Reach a camera that is not on the IEM network/)).toBeTruthy();
  });

  it("carries no scrollable region — the sections switch, the page never scrolls", () => {
    const { container } = render(<AgamossCapabilityWindow onClose={vi.fn()} />);
    const map = container.querySelector(".agamoss-map");
    expect(map).toBeTruthy();
    // The map's own containers are overflow-hidden by its stylesheet;
    // no element inside the window body may opt back into scrolling.
    for (const el of Array.from(container.querySelectorAll(".agamoss-map *"))) {
      const style = (el as HTMLElement).style;
      expect(style.overflow).not.toBe("auto");
      expect(style.overflowY).not.toBe("auto");
      expect(style.overflowY).not.toBe("scroll");
    }
  });
});
