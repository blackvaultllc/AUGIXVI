import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OsirisCameraWindow } from "@/avatar/windows/OsirisCameraWindow";

/**
 * THE CAMERA WINDOW'S QUIET STATES (owner orders 2026-12-01):
 * asleep it invites the wake; in the dark it shows the dark
 * plate and NO controls stand over it — the dark ends on its
 * own word ("wake up"), not on a button.
 */
const noop = () => {};
const noStream = () => null;

describe("Osiris's camera window — sleep and dark", () => {
  it("asleep, it invites the wake phrase and offers the button", () => {
    const { container } = render(
      <OsirisCameraWindow
        mode="asleep"
        montuExtended={false}
        montuWatching={false}
        sharedStream={noStream}
        onClose={noop}
        onWake={noop}
        onSleep={noop}
        onToggleMontu={noop}
      />,
    );
    expect(container.textContent).toContain("The camera sleeps.");
    expect(container.textContent).toContain("Osiris awaken");
    expect(container.textContent).toContain("Wake the camera");
    expect(container.textContent).toContain("Watching: Osiris");
    expect(container.textContent).toContain("Montu has no camera permission");
  });

  it("in the dark, the plate stands and no wake button exists", () => {
    const { container } = render(
      <OsirisCameraWindow
        mode="dark"
        montuExtended={false}
        montuWatching={false}
        sharedStream={noStream}
        onClose={noop}
        onWake={noop}
        onSleep={noop}
        onToggleMontu={noop}
      />,
    );
    expect(container.textContent).toContain("GOING DARK");
    expect(container.textContent).toContain("The camera does not see you.");
    expect(container.textContent).not.toContain("Wake the camera");
    expect(container.textContent).not.toContain("Put the camera to sleep");
    // No video element is even mounted in the dark — nothing can capture.
    expect(container.querySelector("video")).toBeNull();
  });
});
