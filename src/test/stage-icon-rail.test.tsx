import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StageIconRail } from "@/avatar/StageIconRail";

/**
 * THE LEFT ICON RAIL (owner order 2026-12-06 ~18:23 CST): the
 * bottom chat window's four keys — paperclip, smiley, mic,
 * sparkles — stand in the top-left corner of the stage as
 * round buttons in the top-right trio's dress, serving Osiris's
 * bar. These pins hold their wiring: each key fires the same
 * act it fired on the window.
 */
function renderRail(over: Partial<Parameters<typeof StageIconRail>[0]> = {}) {
  const props = {
    voiceAvailable: true,
    voiceListening: false,
    onToggleVoice: vi.fn(),
    onAttachFile: vi.fn(),
    onSend: vi.fn(),
    onInsertEmoji: vi.fn(),
    ...over,
  };
  const utils = render(<StageIconRail {...props} />);
  return { ...utils, props };
}

describe("the left icon rail", () => {
  it("stands with the four keys: clip, smiley, mic, sparkles", () => {
    renderRail();
    expect(screen.getByRole("button", { name: "Attach a picture or file" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add an emoji" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start voice input" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send the message to Osiris" })).toBeInTheDocument();
  });

  it("the sparkle sends through the bar's controls", () => {
    const { props } = renderRail();
    fireEvent.click(screen.getByRole("button", { name: "Send the message to Osiris" }));
    expect(props.onSend).toHaveBeenCalledTimes(1);
  });

  it("the mic toggles the ear, and shows its stop face while listening", () => {
    const { props } = renderRail({ voiceListening: true });
    fireEvent.click(screen.getByRole("button", { name: "Stop voice input" }));
    expect(props.onToggleVoice).toHaveBeenCalledTimes(1);
  });

  it("the mic is disabled where voice input is unavailable", () => {
    renderRail({ voiceAvailable: false });
    expect(screen.getByRole("button", { name: "Start voice input" })).toBeDisabled();
  });

  it("the smiley opens the picker and a pick inserts into the bar's draft", () => {
    const { props } = renderRail();
    fireEvent.click(screen.getByRole("button", { name: "Add an emoji" }));
    fireEvent.click(screen.getByRole("button", { name: "Insert ⭐" }));
    expect(props.onInsertEmoji).toHaveBeenCalledWith("⭐");
  });
});
