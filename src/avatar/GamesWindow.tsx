/**
 * GAMES WINDOW — the seven cybersecurity learning games inside
 * the Captain's command (his order, 2026-12-05: "Get them inside
 * my command right away").
 *
 * Operator-side only: it renders inside the signed-in stage like
 * every other window — never on the learner's side, never on
 * Violet's door. Black, gold, and red, the construct's colors.
 *
 * Bitburner plays HERE (its official web version allows
 * framing — verified 2026-12-05). Microcorruption refuses
 * framing (X-Frame-Options: DENY), so its entry opens the real
 * site in a new tab and says why — no dead frame pretending to
 * work. The five Steam titles open their Steam pages.
 *
 * Doctrine (his word): the games' logic cross-references his
 * real defense program. Defense stays on 24/7; offense is for
 * danger needs only, when going dark opens the war room.
 */
import { useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { GAMES_ROSTER, type GameEntry } from "./gamesRoster";

const GOLD = "var(--avatar-hud-accent, #d4af37)";
const RED = "#c0392b";

function GameDetail({ game }: { game: GameEntry }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div>
      <h3 style={{ margin: "0 0 4px", color: GOLD }}>
        {game.name}
        {game.year ? ` (${game.year})` : ""} — {game.price}
      </h3>
      <p style={{ margin: "4px 0" }}>{game.whatYouDo}</p>
      <p style={{ margin: "4px 0", opacity: 0.85 }}>
        <strong style={{ color: GOLD }}>Teaches:</strong> {game.teaches}
      </p>
      {game.playMode === "embed" ? (
        <div>
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            style={{
              background: "transparent",
              border: `1px solid ${GOLD}`,
              color: GOLD,
              padding: "6px 14px",
              cursor: "pointer",
              borderRadius: 4,
            }}
          >
            {playing ? "Close the game" : `Play ${game.name} here`}
          </button>
          {playing && (
            <iframe
              title={`${game.name} — playable in the construct`}
              src={game.url}
              style={{
                width: "100%",
                height: 520,
                marginTop: 10,
                border: `1px solid ${GOLD}`,
                background: "#000",
              }}
            />
          )}
        </div>
      ) : (
        <div>
          <a
            href={game.url}
            target="_blank"
            rel="noreferrer"
            style={{ color: GOLD, textDecoration: "underline" }}
          >
            {game.id === "microcorruption"
              ? "Open Microcorruption in a new tab"
              : `Open ${game.name} on Steam`}
          </a>
          {game.id === "microcorruption" && (
            <p style={{ margin: "4px 0", opacity: 0.75 }}>
              Microcorruption refuses to be framed (X-Frame-Options: DENY), so it
              opens on its own site — stated plainly, no dead frame.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function GamesWindow({ onClose }: { onClose: () => void }) {
  const firstGame = GAMES_ROSTER[0]!;
  const [selectedId, setSelectedId] = useState<string>(firstGame.id);
  const selected = GAMES_ROSTER.find((game) => game.id === selectedId) ?? firstGame;
  return (
    <FloatingWindow fitContentHeight
      id="games"
      title="Games — the training ground"
      onClose={onClose}
      initialWidth={860}
      initialHeight={640}
    >
      <div style={{ padding: 12 }}>
        <p style={{ margin: "0 0 10px", borderLeft: `3px solid ${RED}`, paddingLeft: 8 }}>
          Seven games, one purpose: their logic cross-references the defense program.
          Defense stays on 24/7 — offense is for danger needs only, when going dark
          opens the war room.
        </p>
        <div
          aria-label="The seven games"
          style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}
        >
          {GAMES_ROSTER.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => setSelectedId(game.id)}
              aria-pressed={game.id === selected.id}
              style={{
                background: game.id === selected.id ? GOLD : "transparent",
                color: game.id === selected.id ? "#000" : GOLD,
                border: `1px solid ${GOLD}`,
                padding: "5px 10px",
                cursor: "pointer",
                borderRadius: 4,
              }}
            >
              {game.name} · {game.price}
            </button>
          ))}
        </div>
        <GameDetail key={selected.id} game={selected} />
      </div>
    </FloatingWindow>
  );
}
