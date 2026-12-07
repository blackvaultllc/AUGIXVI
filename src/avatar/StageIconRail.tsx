/**
 * THE LEFT ICON RAIL (owner order 2026-12-06 ~18:23 CST,
 * superseding the bottom chat window's standing form):
 * "take the clip, the paperclip, the smiley face and the mic
 * and the other thing — take those four things, make them go
 * like the ones on the top right, and put them on the left
 * hand side... we're not going to use this big ugly thing
 * anymore."
 *
 * The four keys the bottom window carried — paperclip
 * (attach), smiley (emoji), mic (voice input), sparkles
 * (send) — stand here as round icon buttons in the TOP LEFT
 * corner of the stage (owner order 2026-12-06, his later
 * call: up top on the left hand side, going vertical like
 * the bell notification's cluster), in the same dress as
 * the top-right trio (black, gold border, gold key). They
 * serve the one place
 * he writes now: Osiris's bar. The sparkle sends the bar's
 * draft and the smiley inserts into it, both through the
 * bar controls the medallion registers; the paperclip hands
 * the picked file to the stage's attachment router, exactly
 * as the window's clip did; the mic toggles the same ear.
 *
 * The rail is a tool column, never a window: nothing here
 * opens over the stage except the small emoji picker he
 * summons with the smiley key, and it folds away on an
 * outside press or Escape (the medallion-menu discipline).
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
  /** The ear exists in this browser (the mic key's enable). */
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
    <div className="stage-icon-rail" ref={rootRef} aria-label="Message tools">
      {onAttachFile && (
        <>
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
        </>
      )}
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
      <button
        type="button"
        className="stage-icon-rail__button"
        onClick={onToggleVoice}
        disabled={!voiceAvailable}
        aria-label={voiceListening ? "Stop voice input" : "Start voice input"}
        title={
          voiceAvailable ? "Toggle voice input" : "Voice input is unavailable in this browser"
        }
      >
        {voiceListening ? (
          <MicOff aria-hidden="true" size={16} />
        ) : (
          <Mic aria-hidden="true" size={16} />
        )}
      </button>
      <button
        type="button"
        className="stage-icon-rail__button"
        onClick={onSend}
        aria-label="Send the message to Osiris"
        title="Send — the bar's line to Osiris"
      >
        <Sparkles aria-hidden="true" size={16} />
      </button>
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
