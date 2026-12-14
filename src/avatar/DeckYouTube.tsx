/**
 * THE YOUTUBE PLAYER — THE DECK'S OWN BOX (owner order
 * 2026-12-14 ~16:27 CST: "Make sure I have my YouTube
 * player so I can play music if I want while I'm working
 * on stuff. Make sure my construct knows to open it and
 * type in what I need if I tell it — basically if I had no
 * hands, it can do everything just with me telling it with
 * my voice.").
 *
 * The player stands in the deck's stage container box like
 * the deck's other windows (open / minimize / close under
 * the seat law), playable while he works. It rides the
 * house's own embed road — the same resolvePlayerSource
 * and embed form the stage's Player window uses
 * (windows.tsx): a link plays the video itself through
 * YouTube's no-cookie embed; a name plays through the
 * search embed, the top result first. Its history is the
 * player's own standing history (the same device record
 * the stage player keeps), so what he plays in either
 * place stands in both.
 *
 * THE HANDS-FREE ROAD is the construct's voice command
 * path itself (actionCommands.ts, carried in AvatarStage):
 * spoken or typed at the bar — "open YouTube", "play
 * <name>", "search YouTube for <name>", "close the
 * player" — the construct opens the player, types what he
 * said into it, and plays. This box is the deck's standing
 * surface for the same road; nothing here pretends a
 * second one.
 */
import { useState } from "react";
import { embedSrc, resolvePlayerSource } from "./windows/windows";

const HISTORY_KEY = "augi.player.history.v1";

interface PlayedEntry {
  title: string;
  url: string;
}

function loadHistory(): PlayedEntry[] {
  try {
    const raw = globalThis.localStorage?.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{ title?: unknown; url?: unknown }>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((v) => typeof v.title === "string" && typeof v.url === "string")
      .map((v) => ({ title: v.title as string, url: v.url as string }))
      .slice(0, 8);
  } catch {
    return [];
  }
}

export function DeckYouTube() {
  const [current, setCurrent] = useState<{ videoId: string; title: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [history] = useState<PlayedEntry[]>(loadHistory);

  const play = (input: string) => {
    const resolved = resolvePlayerSource(input);
    if (!resolved) return;
    setCurrent(resolved);
    setDraft("");
  };

  return (
    <div className="office-deck__youtube">
      {current ? (
        <iframe
          className="office-deck__youtube-screen"
          src={embedSrc(current.videoId)}
          title={current.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="office-deck__youtube-screen office-deck__youtube-screen--empty">
          <p className="office-deck__note">
            THE PLAYER STANDS READY — paste a link, type a song or video name, or tell the
            seat by voice: &ldquo;play&rdquo; and the name, and it plays.
          </p>
        </div>
      )}
      <form
        className="office-deck__youtube-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim()) play(draft);
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Paste a link or type a song / video name…"
          aria-label="Video link or name"
        />
        <button type="submit" className="office-deck__cmd" disabled={!draft.trim()}>
          Play
        </button>
      </form>
      {history.length > 0 && (
        <div className="office-deck__youtube-history">
          <p className="office-deck__note">RECENTLY PLAYED — THE PLAYER&rsquo;S OWN RECORD</p>
          {history.map((entry, i) => (
            <button
              key={`${entry.url}-${i}`}
              type="button"
              className="office-deck__cmd"
              onClick={() => play(entry.url)}
            >
              {entry.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
