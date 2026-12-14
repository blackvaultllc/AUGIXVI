/**
 * OPERATOR WINDOWS — Notepad, Chalkboard, YouTube player (owner order
 * 2026-11-11). Each is a FloatingWindow; notes persist locally and privately
 * (operator-only storage, never synced anywhere). The player stores links,
 * history and named playlists in localStorage — private to this browser.
 * The Browser window joined them 2026-12-07 (the action
 * abilities): the construct's own web view, on the same base.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, Pencil, Play, Plus, Save, Trash2 } from "lucide-react";
import { FloatingWindow } from "./FloatingWindow";
import { CHALK_COLORS, useChalkCanvas } from "./ChalkCanvas";

/* ----------------------------- NOTEPAD ---------------------------------- */

type Note = { id: string; title: string; body: string; updated: number };
const NOTES_KEY = "augi.notepad.notes.v1";

function loadNotes(): Note[] {
  try {
    const raw = globalThis.localStorage?.getItem(NOTES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (n): n is Note => typeof n === "object" && n !== null && typeof (n as Note).id === "string",
    );
  } catch {
    return [];
  }
}

export function NotepadWindow({ onClose }: { onClose: () => void }) {
  const [notes, setNotes] = useState(loadNotes);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = notes.find((n) => n.id === activeId) ?? null;

  const persist = useCallback((next: Note[]) => {
    setNotes(next);
    try {
      globalThis.localStorage?.setItem(NOTES_KEY, JSON.stringify(next));
    } catch {
      // storage full — keep working in memory
    }
  }, []);

  const createNote = () => {
    const note: Note = {
      id: `note-${Date.now()}`,
      title: "Untitled note",
      body: "",
      updated: Date.now(),
    };
    persist([note, ...notes]);
    setActiveId(note.id);
  };

  const updateActive = (patch: Partial<Note>) => {
    if (!active) return;
    persist(notes.map((n) => (n.id === active.id ? { ...n, ...patch, updated: Date.now() } : n)));
  };

  const deleteActive = () => {
    if (!active) return;
    const rest = notes.filter((n) => n.id !== active.id);
    persist(rest);
    setActiveId(rest[0]?.id ?? null);
  };

  return (
    <FloatingWindow fitContentHeight id="notepad" title="Notepad — private" onClose={onClose} initialWidth={440}>
      <div className="window-notepad">
        <div className="window-notepad__sidebar">
          <button type="button" className="window-btn" onClick={createNote}>
            <Plus aria-hidden="true" /> New note
          </button>
          <ul>
            {[...notes]
              .sort((a, b) => b.updated - a.updated)
              .map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    className={n.id === activeId ? "is-active" : undefined}
                    onClick={() => setActiveId(n.id)}
                  >
                    {n.title || "Untitled"}
                  </button>
                </li>
              ))}
          </ul>
        </div>
        <div className="window-notepad__editor">
          {active ? (
            <>
              <input
                className="window-notepad__title"
                value={active.title}
                onChange={(e) => updateActive({ title: e.target.value })}
                aria-label="Note title"
              />
              <textarea
                className="window-notepad__body"
                value={active.body}
                onChange={(e) => updateActive({ body: e.target.value })}
                placeholder="Only you can read this — it stays in this browser."
                aria-label="Note body"
              />
              <div className="window-notepad__actions">
                <button type="button" className="window-btn" onClick={deleteActive}>
                  <Trash2 aria-hidden="true" /> Delete
                </button>
                <span className="window-hint">
                  Saved automatically — <Save aria-hidden="true" /> private to this browser.
                </span>
              </div>
            </>
          ) : (
            <p className="window-hint">Pick a note on the left, or create one.</p>
          )}
        </div>
      </div>
    </FloatingWindow>
  );
}

/* ---------------------------- CHALKBOARD -------------------------------- */

const CHALK_KEY = "augi.chalkboard.drawing.v1";

export function ChalkboardWindow({
  onClose,
  externalText,
}: {
  onClose: () => void;
  /** Text Osiris was told to write on the board. */
  externalText?: string | null;
}) {
  const [text, setText] = useState(() => {
    try {
      return globalThis.localStorage?.getItem(CHALK_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const chalk = useChalkCanvas(CHALK_COLORS);

  useEffect(() => {
    if (externalText != null && externalText !== "") {
      setText((current) => `${current}${current ? "\n" : ""}${externalText}`);
    }
  }, [externalText]);

  useEffect(() => {
    try {
      globalThis.localStorage?.setItem(CHALK_KEY, text);
    } catch {
      // best effort
    }
  }, [text]);

  return (
    <FloatingWindow
      id="chalkboard"
      title="Chalkboard"
      onClose={onClose}
      initialWidth={480}
      initialHeight={380}
    >
      <div className="window-chalkboard">
        <div className="window-chalkboard__tools">
          {chalk.colors.map((c) => (
            <button
              key={c}
              type="button"
              className={`window-chalkboard__chalk${chalk.color === c && !chalk.erasing ? " is-active" : ""}`}
              style={{ background: c }}
              onClick={() => {
                chalk.setColor(c);
                chalk.setErasing(false);
              }}
              aria-label={`Chalk color ${c}`}
            />
          ))}
          <button
            type="button"
            className={`window-btn${chalk.erasing ? " is-active" : ""}`}
            onClick={() => chalk.setErasing(!chalk.erasing)}
          >
            <Eraser aria-hidden="true" /> {chalk.erasing ? "Rubbing…" : "Rub to erase"}
          </button>
          <button type="button" className="window-btn" onClick={chalk.clear}>
            <Pencil aria-hidden="true" /> Clean board
          </button>
        </div>
        <canvas
          ref={chalk.canvasRef}
          className="window-chalkboard__canvas"
          onPointerDown={chalk.onPointerDown}
          onPointerMove={chalk.onPointerMove}
          onPointerUp={chalk.onPointerUp}
          onPointerLeave={chalk.onPointerUp}
          aria-label="Chalkboard drawing surface — draw with the mouse or touch"
        />
        {/* Osiris writing: text appears over the drawing. */}
        {text && (
          <pre className="window-chalkboard__text-overlay" aria-label="Writing from Osiris">
            {text}
          </pre>
        )}
      </div>
    </FloatingWindow>
  );
}

/* --------------------------- YOUTUBE PLAYER ----------------------------- */

type VideoLink = { id: string; title: string; url: string; added: number };
type Playlist = { id: string; name: string; videoIds: string[] };
const HISTORY_KEY = "augi.player.history.v1";
const PLAYLISTS_KEY = "augi.player.playlists.v1";

/** Extract a YouTube video id from a raw URL, or null. */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return url.pathname.slice(1).split("/")[0] || null;
    }
    if (host.endsWith("youtube.com")) {
      if (url.searchParams.get("v")) return url.searchParams.get("v");
      const parts = url.pathname.split("/").filter(Boolean);
      const idx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "live");
      if (idx >= 0 && parts[idx + 1]) return parts[idx + 1] ?? null;
    }
  } catch {
    // not a URL — fall through
  }
  // A bare 11-character id.
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

/** Resolve a "song name" or link into an embeddable YouTube URL. */
export function resolvePlayerSource(input: string): { videoId: string; title: string } | null {
  const id = extractYouTubeId(input);
  if (id) return { videoId: id, title: input.trim().slice(0, 80) || "Video" };
  // Search by name: use the YouTube no-cookie search embed trick via the
  // results page — embedding search directly is unreliable, so the player
  // opens the first-result embed through youtube's search param form.
  const query = encodeURIComponent(input.trim());
  if (!query) return null;
  return { videoId: `search:${query}`, title: input.trim().slice(0, 80) };
}

export function embedSrc(videoId: string): string {
  if (videoId.startsWith("search:")) {
    const query = videoId.slice("search:".length);
    return `https://www.youtube.com/embed?listType=search&list=${query}`;
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // best effort
  }
}

export function PlayerWindow({
  onClose,
  seedInput,
}: {
  onClose: () => void;
  seedInput?: string | null;
}) {
  const [history, setHistory] = useState<VideoLink[]>(() => loadJson<VideoLink[]>(HISTORY_KEY, []));
  const [playlists, setPlaylists] = useState<Playlist[]>(() =>
    loadJson<Playlist[]>(PLAYLISTS_KEY, []),
  );
  const [current, setCurrent] = useState<VideoLink | null>(() =>
    seedInput ? (resolveToLink(seedInput) ?? null) : null,
  );
  const [draft, setDraft] = useState(seedInput ?? "");
  const [playlistName, setPlaylistName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function resolveToLink(input: string): VideoLink | null {
    const resolved = resolvePlayerSource(input);
    if (!resolved) return null;
    return {
      id: `v-${resolved.videoId}-${Date.now()}`,
      title: resolved.title,
      url: resolved.videoId,
      added: Date.now(),
    };
  }

  useEffect(() => {
    if (seedInput) {
      play(seedInput);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedInput]);

  const play = useCallback(
    (input: string) => {
      const link = resolveToLink(input);
      if (!link) return;
      setCurrent(link);
      setHistory((prev) => {
        const next = [link, ...prev.filter((v) => v.url !== link.url)].slice(0, 100);
        saveJson(HISTORY_KEY, next);
        return next;
      });
      setDraft("");
    },
    // resolveToLink is a pure closure over nothing — stable.

    [],
  );

  const savePlaylist = () => {
    const name = playlistName.trim();
    if (!name) return;
    const ids = history.slice(0, 10).map((v) => v.id);
    const next = [{ id: `pl-${Date.now()}`, name, videoIds: ids }, ...playlists].slice(0, 30);
    setPlaylists(next);
    saveJson(PLAYLISTS_KEY, next);
    setPlaylistName("");
  };

  const playlistVideos = (playlist: Playlist): VideoLink[] =>
    playlist.videoIds
      .map((id) => history.find((v) => v.id === id))
      .filter((v): v is VideoLink => Boolean(v));

  return (
    <FloatingWindow
      fitContentHeight
      id="player"
      title="Player — YouTube"
      onClose={onClose}
      initialWidth={500}
      initialHeight={400}
    >
      <div className="window-player">
        {current ? (
          <iframe
            className="window-player__screen"
            src={embedSrc(current.url)}
            title={current.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="window-player__screen window-player__screen--empty">
            <Play aria-hidden="true" /> Paste a YouTube link, or type a song name.
          </div>
        )}
        <form
          className="window-player__form"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) play(draft);
          }}
        >
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Paste a link or type a song / video name…"
            aria-label="Video link or name"
          />
          <button type="submit" className="window-btn" disabled={!draft.trim()}>
            <Play aria-hidden="true" /> Play
          </button>
        </form>
        <div className="window-player__lists">
          <section>
            <h4>History — every link saved</h4>
            <ul>
              {history.slice(0, 12).map((v) => (
                <li key={v.id}>
                  <button type="button" onClick={() => play(v.url)} title={v.title}>
                    {v.title}
                  </button>
                </li>
              ))}
              {history.length === 0 && <li className="window-hint">Nothing played yet.</li>}
            </ul>
          </section>
          <section>
            <h4>Playlists</h4>
            <div className="window-player__save-row">
              <input
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                placeholder="Name this playlist…"
                aria-label="Playlist name"
              />
              <button
                type="button"
                className="window-btn"
                onClick={savePlaylist}
                disabled={!playlistName.trim()}
              >
                <Save aria-hidden="true" /> Save
              </button>
            </div>
            <ul>
              {playlists.map((p) => (
                <li key={p.id}>
                  <strong>{p.name}</strong>{" "}
                  <span className="window-hint">({playlistVideos(p).length} tracks)</span>
                </li>
              ))}
              {playlists.length === 0 && <li className="window-hint">No playlists yet.</li>}
            </ul>
          </section>
        </div>
      </div>
    </FloatingWindow>
  );
}

/* ----------------------------- BROWSER ---------------------------------- */

/**
 * THE BROWSER WINDOW — the construct's own web view (owner
 * orders 2026-12-07, the action abilities: "Open a browser.
 * Open YouTube."). A FloatingWindow like every panel in the
 * family, so the presentation stands for it too: it rises in
 * its own container, the deity steps aside, and putting it
 * away fades it back.
 *
 * The honesty of the frame: some sites refuse to stand
 * inside another page (their own frame rules), and a frame
 * cannot report its own refusal. So the window never pretends:
 * under the frame stands the plain note and the DIRECT road
 * to the same page, always. YouTube does not stand here at
 * all — its view is the Player, on YouTube's own embeddable
 * road (actionCommands.ts carries the routing).
 */
export function BrowserWindow({
  onClose,
  seed,
}: {
  onClose: () => void;
  seed?: { url: string | null; name: string } | null;
}) {
  const [current, setCurrent] = useState<{ url: string; name: string } | null>(
    seed?.url ? { url: seed.url, name: seed.name } : null,
  );
  const [draft, setDraft] = useState(seed?.url ?? "");

  useEffect(() => {
    if (seed?.url) {
      setCurrent({ url: seed.url, name: seed.name });
      setDraft(seed.url);
    }
  }, [seed]);

  const go = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    const url = /^https?:\/\//i.test(t)
      ? t
      : `https://${t.replace(/\s+/g, "")}`;
    let name = t;
    try {
      name = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      // The name stays as typed; the frame will say the rest.
    }
    setCurrent({ url, name });
    setDraft(url);
  };

  return (
    <FloatingWindow
      id="browser"
      title={current ? `Browser — ${current.name}` : "Browser"}
      onClose={onClose}
      initialWidth={640}
      initialHeight={520}
    >
      <div className="window-browser">
        <form
          className="window-player__form"
          onSubmit={(e) => {
            e.preventDefault();
            go(draft);
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a site — wikipedia.org, a full link…"
            aria-label="Site address"
          />
          <button type="submit" className="window-btn" disabled={!draft.trim()}>
            Go
          </button>
        </form>
        {current ? (
          <iframe
            className="window-browser__screen"
            src={current.url}
            title={`Browser — ${current.name}`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            style={{ display: "block", width: "100%", height: 380, border: 0, background: "#000" }}
          />
        ) : (
          <div
            className="window-player__screen window-player__screen--empty"
            style={{ minHeight: 200 }}
          >
            The browser is up. Name a site — “open wikipedia” — or type its
            address above.
          </div>
        )}
        <p className="window-hint">
          Some sites refuse to stand inside another page. If the frame stays
          blank, this site is one of them — nothing is broken.{" "}
          {current && (
            <a href={current.url} target="_blank" rel="noreferrer">
              Open {current.name} directly
            </a>
          )}
        </p>
      </div>
    </FloatingWindow>
  );
}
