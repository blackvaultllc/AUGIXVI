import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StageIconRail } from "@/avatar/StageIconRail";

/**
 * THE MESSAGE TOOLS (owner order 2026-12-07, superseding the
 * stage rail of 2026-12-06): the bottom chat window's four
 * keys — paperclip, smiley, mic, sparkles — stand NOWHERE on
 * the stage. They live inside Osiris's three-lines menu as a
 * labeled section, in the same black/gold round dress,
 * serving Osiris's bar. These pins hold their wiring: each
 * key fires the same act it fired on the window and the rail.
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

describe("the message tools inside Osiris's menu", () => {
  it("each key is captioned so its purpose is plain", () => {
    renderRail();
    expect(screen.getByText("Attach")).toBeInTheDocument();
    expect(screen.getByText("Emoji")).toBeInTheDocument();
    expect(screen.getByText("Voice")).toBeInTheDocument();
    expect(screen.getByText("Send")).toBeInTheDocument();
    expect(screen.getByText("Message tools")).toBeInTheDocument();
  });

  it("stands with the four keys: clip, smiley, mic, sparkles", () => {
    renderRail();
    expect(screen.getByRole("button", { name: "Attach a picture or file" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add an emoji" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start voice input" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send the message to King Zero" })).toBeInTheDocument();
  });

  it("the sparkle sends through the bar's controls", () => {
    const { props } = renderRail();
    fireEvent.click(screen.getByRole("button", { name: "Send the message to King Zero" }));
    expect(props.onSend).toHaveBeenCalledTimes(1);
  });

  it("the mic toggles the ear, and shows its stop face while listening", () => {
    const { props } = renderRail({ voiceListening: true });
    fireEvent.click(screen.getByRole("button", { name: "Stop voice input" }));
    expect(props.onToggleVoice).toHaveBeenCalledTimes(1);
  });

  it("the mic is never disabled — where voice input is unavailable the tap still lands, so the ear can state why", () => {
    // Supersedes the old disabled pin (owner voice defect,
    // 2026-12-08): a disabled key "doesn't do anything" and its
    // tooltip never shows on a phone. The key stays live; the ear
    // itself speaks the reason in the command box.
    const { props } = renderRail({ voiceAvailable: false });
    const mic = screen.getByRole("button", { name: "Start voice input" });
    expect(mic).not.toBeDisabled();
    fireEvent.click(mic);
    expect(props.onToggleVoice).toHaveBeenCalledTimes(1);
  });

  it("the smiley opens the picker and a pick inserts into the bar's draft", () => {
    const { props } = renderRail();
    fireEvent.click(screen.getByRole("button", { name: "Add an emoji" }));
    fireEvent.click(screen.getByRole("button", { name: "Insert ⭐" }));
    expect(props.onInsertEmoji).toHaveBeenCalledWith("⭐");
  });
});
