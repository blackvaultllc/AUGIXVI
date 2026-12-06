import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CaptainsOfficeView } from "@/avatar/CaptainsOffice";
import type { OfficeKnock } from "@/avatar/captainsOffice";

/**
 * THE CASE ROOM (owner order 2026-12-06) — the room inside
 * the Office, and its privacy. It stands in the Office's own
 * layer and nowhere else; without his operator session it
 * stays closed and shows nothing — no sections, no content.
 * It is built empty: nothing is seeded, ever.
 */

function renderOffice() {
  render(
    <CaptainsOfficeView
      knocks={[] as OfficeKnock[]}
      guest={null}
      daddyRinging={false}
      onAdmit={vi.fn()}
      onDismiss={vi.fn()}
      onGuestLeave={vi.fn()}
      onTalkToAnubis={vi.fn()}
      onGoToCall={vi.fn()}
      onClose={vi.fn()}
    />,
  );
}

describe("the case room in the office", () => {
  it("stands as a door in the office, beside the Study", () => {
    renderOffice();
    expect(screen.getByRole("button", { name: "Case Room" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Study" })).toBeInTheDocument();
  });

  it("opens in the office layer and stays closed without his sign-in", async () => {
    renderOffice();
    fireEvent.click(screen.getByRole("button", { name: "Case Room" }));
    expect(screen.getByText("Case Room", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText(/This room is yours alone/)).toBeInTheDocument();
    // No operator session exists in this test browser, so the
    // room stays closed — and none of its sections stand.
    expect(
      await screen.findByText(/stays closed without your operator sign-in/),
    ).toBeInTheDocument();
    expect(screen.queryByText("Documents")).not.toBeInTheDocument();
    expect(screen.queryByText("Timeline")).not.toBeInTheDocument();
    expect(screen.queryByText("Notes")).not.toBeInTheDocument();
    expect(screen.queryByText(/No documents yet/)).not.toBeInTheDocument();
  });

  it("is referenced by the office and its own modules — and no other surface", () => {
    const srcRoot = resolve(process.cwd(), "src");
    const allowed = new Set([
      "avatar/CaptainsOffice.tsx",
      "avatar/CaseRoomView.tsx",
      "avatar/caseRoom.ts",
      "avatar/caseRoom.server.ts",
      "avatar/caseRoomStore.server.ts",
      "test/case-room.test.ts",
      "test/case-room-view.test.tsx",
    ]);
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(ts|tsx)$/.test(entry.name)) {
          const relative = full
            .slice(srcRoot.length + 1)
            .split("\\")
            .join("/");
          if (allowed.has(relative)) continue;
          const text = readFileSync(full, "utf8");
          if (/CaseRoom|caseRoom/.test(text)) offenders.push(relative);
        }
      }
    };
    walk(srcRoot);
    expect(offenders).toEqual([]);
  });
});
