/**
 * THE MESSAGE TOOLS — THE FOUR KEYS INSIDE OSIRIS'S MENU
 * (owner order 2026-12-07, voice call, superseding the
 * top-left rail of 2026-12-06):
 * "When I hit those three little lines and it opens up the
 * stuff — that stuff that's on the left side of the screen,
 * you can put that inside those three little lines and get
 * rid of it from the screen. I don't want to see it there."
 *
 * The four keys the bottom chat window once carried —
 * paperclip (attach), smiley (emoji), mic (voice input),
 * sparkles (send) — stood first on a left rail, then in the
 * top-left corner. They stand on NO part of the stage now:
 * they live inside Osiris's three-lines menu, as a labeled
 * section of his menu panel, in the same black/gold round
 * dress. They serve the one place he writes: Osiris's bar.
 * The sparkle sends the bar's draft and the smiley inserts
 * into it, both through the bar controls the medallion
 * registers; the paperclip hands the picked file to the
 * stage's attachment router, exactly as the window's clip
 * did; the mic toggles the same ear.
 *
 * The emoji picker opens INSIDE the menu, in the panel's
 * own flow, and folds away on an outside press or Escape
 * (the medallion-menu discipline) — nothing of this section
 * ever stands over the stage.
 */
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Paperclip, Smile, Sparkles } from "lucide-react";
import { CHAT_EMOJIS } from "./CommandBox";

export function StageIconRail({
  voiceAvailable,
  voiceListening,
  onToggleVoice,
  onAttachFile,
  onSend,
  onInsertEmoji,
}: {
  /**
   * The ear exists in this browser. The mic key is never disabled
   * (owner voice defect, 2026-12-08): a disabled key says nothing,
   * and on a phone its tooltip never shows — the key stays tappable
   * and the ear itself states, in words, why it cannot listen here.
   */
  voiceAvailable: boolean;
  /** The ear is open — the mic key shows its stop face. */
  voiceListening: boolean;
  /** Mic key: toggle the stage's ear, as the window's key did. */
  onToggleVoice: () => void;
  /** Paperclip key: a picked file goes to the stage's router. */
  onAttachFile?: (file: File) => void;
  /** Sparkle key: send the Osiris bar's current draft. */
  onSend: () => void;
  /** Smiley key: insert the picked emoji into the bar's draft. */
  onInsertEmoji: (emoji: string) => void;
}) {
  const [emojiOpen, setEmojiOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const attachRef = useRef<HTMLInputElement>(null);

  // The picker folds away on an outside press or Escape —
  // a tool he opens, never furniture.
  useEffect(() => {
    if (!emojiOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setEmojiOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEmojiOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [emojiOpen]);

  return (
    <div className="stage-icon-rail" ref={rootRef} role="group" aria-label="Message tools">
      <span className="stage-icon-rail__title" aria-hidden="true">
        Message tools
      </span>
      <div className="stage-icon-rail__keys">
        {onAttachFile && (
          <span className="stage-icon-rail__tool">
            <input
              ref={attachRef}
              type="file"
              className="sr-only"
              aria-label="Attach a picture or file"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) onAttachFile(file);
              }}
            />
            <button
              type="button"
              className="stage-icon-rail__button"
              onClick={() => attachRef.current?.click()}
              aria-label="Attach a picture or file"
              title="Attach a picture or file"
            >
              <Paperclip aria-hidden="true" size={16} />
            </button>
            <span className="stage-icon-rail__caption" aria-hidden="true">
              Attach
            </span>
          </span>
        )}
        <span className="stage-icon-rail__tool">
          <button
            type="button"
            className="stage-icon-rail__button"
            onClick={() => setEmojiOpen((open) => !open)}
            aria-expanded={emojiOpen}
            aria-label={emojiOpen ? "Close the emoji picker" : "Add an emoji"}
            title="Add an emoji"
          >
            <Smile aria-hidden="true" size={16} />
          </button>
          <span className="stage-icon-rail__caption" aria-hidden="true">
            Emoji
          </span>
        </span>
        <span className="stage-icon-rail__tool">
          <button
            type="button"
            className="stage-icon-rail__button"
            onClick={onToggleVoice}
            aria-label={voiceListening ? "Stop voice input" : "Start voice input"}
            title={
              voiceAvailable
                ? "Toggle voice input"
                : "Voice input — tap to hear why it is unavailable here"
            }
          >
            {voiceListening ? (
              <MicOff aria-hidden="true" size={16} />
            ) : (
              <Mic aria-hidden="true" size={16} />
            )}
          </button>
          <span className="stage-icon-rail__caption" aria-hidden="true">
            Voice
          </span>
        </span>
        <span className="stage-icon-rail__tool">
          <button
            type="button"
            className="stage-icon-rail__button"
            onClick={onSend}
            aria-label="Send the message to King Zero"
            title="Send — the bar's line to King Zero"
          >
            <Sparkles aria-hidden="true" size={16} />
          </button>
          <span className="stage-icon-rail__caption" aria-hidden="true">
            Send
          </span>
        </span>
      </div>
      {emojiOpen && (
        <div className="stage-icon-rail__emoji" role="group" aria-label="Emoji picker">
          {CHAT_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="stage-icon-rail__emoji-key"
              onClick={() => onInsertEmoji(emoji)}
              aria-label={`Insert ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
