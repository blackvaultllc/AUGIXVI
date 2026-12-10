/**
 * THE LIFE CHESS WINDOW (owner order 2026-12-10 ~00:36 CST:
 * "Make sure you add the chess table to my command and make
 * sure it has different levels. Just play it right now. It was
 * really good. The opponent kept running until the final
 * piece.").
 *
 * His game, seated in his office beside the DNA Dossier and
 * the Reflection, in the same owner-only pattern: it opens
 * from the operator stage's Records & safety menu and from
 * "life chess" / "open the chess table" / "play chess". It
 * stands on no public or learner surface; Khadija's side is
 * untouched.
 *
 * The table is the sandbox table he approved by play, carried
 * whole: his life (gold) against the World (red), full chess
 * law, tap a piece to see what it is, the move log in the
 * pieces' own names, the "Building your foundation" framing,
 * strategical learning its purpose. The board fills its
 * stage — an 8×8 grid of exactly equal cells — and everything
 * else (rosters, rules, foundation, captured pieces, the log)
 * lives in the Info overlay, as his final sandbox form laid
 * down.
 *
 * THE LEVELS (his order): the World stands at Level 1 Loose,
 * Level 2 Standard, or Level 3 Relentless, named on the table
 * and shown while the game runs. Picking a level starts a
 * fresh game. At every level the World plays to the final
 * piece — it does not resign. The law and the levels live in
 * lifeChess.ts; this window only deals the pieces.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  PIECE_GLYPH,
  PIECE_ROLE,
  WORLD_LEVELS,
  allLegalMoves,
  applyMove,
  chooseWorldMove,
  createInitialState,
  describeMove,
  gameStatus,
  isInCheck,
  legalMovesFrom,
  pieceAt,
  squareName,
  type ChessMove,
  type ChessPiece,
  type ChessSide,
  type ChessState,
  type WorldLevel,
  worldLevelInfo,
} from "./lifeChess";

interface LogEntry {
  side: ChessSide;
  text: string;
}

interface Snapshot {
  state: ChessState;
  log: LogEntry[];
  lastMove: ChessMove | null;
}

type Mode = "ai" | "sandbox";

const START_COUNT: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };

function capturedGlyphs(board: (ChessPiece | null)[][], loser: ChessSide): string[] {
  const now: Record<string, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  for (const row of board)
    for (const p of row) if (p && p.side === loser) now[p.type] = (now[p.type] ?? 0) + 1;
  const out: string[] = [];
  for (const t of ["q", "r", "b", "n", "p"] as const) {
    let missing = (START_COUNT[t] ?? 0) - (now[t] ?? 0);
    if (t === "q" && (now["q"] ?? 0) > 1) missing = 0; // a promoted second queen
    for (let i = 0; i < missing; i++) out.push(PIECE_GLYPH[t]);
  }
  return out;
}

const FOUNDATION_LIFE: readonly string[] = [
  "King Zero stands at the center — the one piece that cannot fall.",
  "Ma'at is the strongest piece on the gold side: truth, balance, order, free in every direction.",
  "Agamoss and Montu hold the straight lines — the full defense and the guard on the flank.",
  "Osiris and Ptah work the long angles — what has passed, judged; what is coming, built.",
  "The Truck and the Drone Bee jump the line — the vehicle and the eye in the sky land where nothing else can.",
  "Eight Security Cameras hold the front line — your eyes, on the ground, first to meet the World.",
];

const FOUNDATION_WORLD: readonly string[] = [
  "The System stands at the World's center, and Isfet — chaos, the opposite of Ma'at — is its strongest piece.",
  "The Gatekeeper and Bureaucracy hold its straight lines: the no at the door, and delay in a tower.",
  "Deception and Distraction work its angles — false information and a pulled focus.",
  "The Bill and the Deadline are its knights: both arrive from an angle you weren't watching, over everything in between.",
  "Eight Obstacles hold its front line: Traffic, Price Hike, Noise, Spam Call, Bad Weather, Outage, Rumor, Delay.",
];

const FOUNDATION_LESSONS: readonly string[] = [
  "Protect the foundation first — the game is lost from the center out, never from the edge in.",
  "Expect the jump — what comes at you sideways, over the pieces in between, is the World's favorite road.",
  "Trade on your terms — give the World nothing for free; every exchange should cost it more than it costs you.",
];

export function LifeChessPanel() {
  const [chess, setChess] = useState<ChessState>(() => createInitialState());
  const [log, setLog] = useState<LogEntry[]>([]);
  const [lastMove, setLastMove] = useState<ChessMove | null>(null);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [detail, setDetail] = useState<ChessPiece | null>(null);
  const [mode, setMode] = useState<Mode>("ai");
  const [level, setLevel] = useState<WorldLevel>(2);
  const [flipped, setFlipped] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const snapshotsRef = useRef<Snapshot[]>([]);

  const status = useMemo(() => gameStatus(chess), [chess]);
  const legalCache = useMemo(
    () => (selected ? legalMovesFrom(chess, selected[0], selected[1]) : []),
    [chess, selected],
  );
  const levelInfo = worldLevelInfo(level);

  const doMove = (move: ChessMove, from: ChessState, fromLog: LogEntry[]) => {
    snapshotsRef.current.push({ state: from, log: fromLog, lastMove });
    const { state: next, captured, piece } = applyMove(from, move);
    const entries: LogEntry[] = [
      ...fromLog,
      { side: piece.side, text: describeMove(from, move, captured, piece) },
    ];
    const nextStatus = gameStatus(next);
    if (nextStatus.checkmate) {
      entries.push({
        side: next.turn,
        text:
          next.turn === "life"
            ? "King Zero is checkmated. The World takes the game."
            : "The System is checkmated. You take the game — the World is defeated.",
      });
    } else if (nextStatus.stalemate) {
      entries.push({
        side: next.turn,
        text: "Stalemate — no legal moves and no check. The game is a draw.",
      });
    } else if (nextStatus.check) {
      entries.push({
        side: next.turn,
        text: `${next.turn === "life" ? "King Zero" : "The System"} is in check.`,
      });
    }
    setChess(next);
    setLog(entries);
    setLastMove(move);
    setSelected(null);
    const landed = pieceAt(next, move.tr, move.tc);
    if (landed) setDetail(landed);
  };

  // The World answers every move in Face the World mode — and
  // it plays to the final piece: while a legal move stands, it
  // moves. There is no resign path here at any level.
  useEffect(() => {
    if (mode !== "ai" || chess.turn !== "world" || status.over) return;
    const timer = setTimeout(() => {
      const move = chooseWorldMove(chess, level);
      if (move) doMove(move, chess, log);
    }, 480);
    return () => clearTimeout(timer);
    // doMove/log ride the closure of the position that scheduled it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chess, mode, level, status.over]);

  const freshGame = (nextLevel?: WorldLevel) => {
    if (nextLevel !== undefined) setLevel(nextLevel);
    snapshotsRef.current = [];
    setChess(createInitialState());
    setLog([]);
    setLastMove(null);
    setSelected(null);
    setDetail(null);
  };

  const undo = () => {
    const snaps = snapshotsRef.current;
    if (snaps.length === 0) return;
    const steps = mode === "ai" && chess.turn === "life" && snaps.length >= 2 ? 2 : 1;
    let snap: Snapshot | undefined;
    for (let i = 0; i < steps; i++) snap = snaps.pop();
    if (!snap) return;
    setChess(snap.state);
    setLog(snap.log);
    setLastMove(snap.lastMove);
    setSelected(null);
  };

  const onSquare = (r: number, c: number) => {
    if (status.over) return;
    if (mode === "ai" && chess.turn === "world") return;
    const p = pieceAt(chess, r, c);
    if (selected) {
      const move = legalCache.find((m) => m.tr === r && m.tc === c);
      if (move) {
        doMove(move, chess, log);
        return;
      }
    }
    if (p && p.side === chess.turn) {
      setSelected([r, c]);
      setDetail(p);
    } else if (p) {
      setDetail(p);
      setSelected(null);
    } else {
      setSelected(null);
    }
  };

  const rows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const checkNow = isInCheck(chess.board, chess.turn);
  const capByLife = capturedGlyphs(chess.board, "world");
  const capByWorld = capturedGlyphs(chess.board, "life");

  let title: string;
  let sub: string;
  if (status.over) {
    title = "Game over";
    sub = log.length > 0 ? (log[log.length - 1]?.text ?? "") : "";
  } else if (chess.turn === "life") {
    title = "Your move, King Zero";
    sub = checkNow
      ? "King Zero is in check — answer it now."
      : mode === "ai"
        ? "Tap one of your gold pieces, then tap where it goes."
        : "Sandbox: you move gold now.";
  } else {
    title = mode === "ai" ? "The World is moving…" : "The World's move";
    sub = checkNow
      ? "The System is in check."
      : mode === "ai"
        ? "Isfet and the System are choosing their answer."
        : "Sandbox: you move red now.";
  }

  return (
    <div className="life-chess">
      <div className="life-chess__topbar">
        <div className="life-chess__turn">
          <p className="life-chess__title">{title}</p>
          <p className="life-chess__sub">{sub}</p>
        </div>
        <span className={`life-chess__badge${checkNow || status.over ? " life-chess__badge--hot" : ""}`}>
          {status.over ? "Finished" : checkNow ? "Check" : chess.turn === "life" ? "Your turn" : "World's turn"}
        </span>
      </div>

      <div className="life-chess__levelbar" role="group" aria-label="The World's level">
        {WORLD_LEVELS.map((l) => (
          <button
            key={l.level}
            type="button"
            className={`life-chess__level${level === l.level ? " is-active" : ""}`}
            aria-pressed={level === l.level}
            onClick={() => freshGame(l.level)}
          >
            {l.name}
          </button>
        ))}
      </div>
      <p className="life-chess__levelline">
        {levelInfo?.line} Picking a level starts a fresh game. At every level the World plays to
        the final piece — it does not resign.
      </p>

      <div className="life-chess__stage">
        <div className="life-chess__board" role="grid" aria-label="Life Chess board">
          {rows.map((r) =>
            cols.map((c) => {
              const p = pieceAt(chess, r, c);
              const isSel = selected !== null && selected[0] === r && selected[1] === c;
              const isLast =
                lastMove !== null &&
                ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c));
              const hint = legalCache.find((m) => m.tr === r && m.tc === c);
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  role="gridcell"
                  className={`life-chess__sq${(r + c) % 2 === 0 ? " life-chess__sq--light" : " life-chess__sq--dark"}${isSel ? " is-selected" : ""}${isLast ? " is-last" : ""}`}
                  aria-label={`${squareName(r, c)}${p ? `: ${p.name}, ${PIECE_ROLE[p.type]}, ${p.side === "life" ? "your side" : "the World"}` : ": empty"}`}
                  onClick={() => onSquare(r, c)}
                >
                  <span className="life-chess__coord">{squareName(r, c)}</span>
                  {hint && <span className={p ? "life-chess__hintring" : "life-chess__hintdot"} />}
                  {p && (
                    <span className={`life-chess__piece life-chess__piece--${p.side}`}>
                      <span className="life-chess__glyph">{PIECE_GLYPH[p.type]}</span>
                      <span className="life-chess__plabel">{p.label}</span>
                    </span>
                  )}
                </button>
              );
            }),
          )}
        </div>

        {infoOpen && (
          <div
            className="life-chess__overlay"
            role="dialog"
            aria-label="Life Chess — pieces, rules, foundation and the move log"
            onClick={(e) => {
              if (e.target === e.currentTarget) setInfoOpen(false);
            }}
          >
            <div className="life-chess__panel">
              <div className="life-chess__panel-head">
                <h3>Pieces &amp; Rules</h3>
                <button type="button" className="life-chess__btn" onClick={() => setInfoOpen(false)}>
                  Close
                </button>
              </div>

              <section aria-label="The piece you tapped">
                <h4>The piece in hand</h4>
                {detail ? (
                  <>
                    <p className={`life-chess__detail-role life-chess__detail-role--${detail.side}`}>
                      {detail.side === "life" ? "Your Life" : "The World"} · {PIECE_ROLE[detail.type]}
                    </p>
                    <p className="life-chess__detail-name">{detail.name}</p>
                    <p>{detail.desc}</p>
                  </>
                ) : (
                  <>
                    <p className="life-chess__detail-name">Tap any piece to see what it is.</p>
                    <p>
                      Every piece keeps its real chess move. What changes is what it stands for — a
                      pawn here is a camera holding its ground, a knight is a vehicle that jumps
                      the line.
                    </p>
                  </>
                )}
              </section>

              <section aria-label="Captured pieces">
                <h4>Captured</h4>
                <p>
                  Taken by your side:{" "}
                  {capByLife.length > 0 ? (
                    <span className="life-chess__cap life-chess__cap--world">{capByLife.join(" ")}</span>
                  ) : (
                    "none yet"
                  )}
                </p>
                <p>
                  Taken by the World:{" "}
                  {capByWorld.length > 0 ? (
                    <span className="life-chess__cap life-chess__cap--life">{capByWorld.join(" ")}</span>
                  ) : (
                    "none yet"
                  )}
                </p>
              </section>

              <section aria-label="Building your foundation">
                <h4>Building your foundation</h4>
                <p>
                  Your side is everything building your foundation, laid out as a chess army. The
                  World&apos;s side is the pressure against it. The game is strategical learning:
                  the same fight, on a board where every move can be studied.
                </p>
                <ul className="life-chess__list">
                  {FOUNDATION_LIFE.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <ul className="life-chess__list">
                  {FOUNDATION_WORLD.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <p>The three lessons of the table:</p>
                <ul className="life-chess__list">
                  {FOUNDATION_LESSONS.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>

              <section aria-label="The rules of the table">
                <h4>The rules</h4>
                <p>
                  Full chess law: legal moves only, captures, castling, en passant, check,
                  checkmate, stalemate. A Security Camera that crosses the whole board is promoted
                  and moves as a queen — a second Ma&apos;at on the field. In Face the World mode
                  the World answers every move you make, at the level standing on the table, and
                  it plays to the final piece — it does not resign. In Sandbox mode you move both
                  sides, so you can set up any fight and play it out. Nothing here is saved —
                  close the window and the board resets.
                </p>
              </section>

              <section aria-label="Move log">
                <h4>Move log</h4>
                {log.length === 0 ? (
                  <p>No moves yet. Your cameras are set, your pieces are ready.</p>
                ) : (
                  <ol className="life-chess__log">
                    {log
                      .slice()
                      .reverse()
                      .map((entry, i) => (
                        <li key={`${log.length - i}`}>
                          <span className="life-chess__log-side">
                            {entry.side === "life" ? "LIFE" : "WORLD"}
                          </span>{" "}
                          {entry.text}
                        </li>
                      ))}
                  </ol>
                )}
              </section>
            </div>
          </div>
        )}
      </div>

      <div className="life-chess__controls">
        <button
          type="button"
          className={`life-chess__btn${mode === "ai" ? " is-active" : ""}`}
          aria-pressed={mode === "ai"}
          onClick={() => setMode("ai")}
        >
          Face the World
        </button>
        <button
          type="button"
          className={`life-chess__btn${mode === "sandbox" ? " is-active" : ""}`}
          aria-pressed={mode === "sandbox"}
          onClick={() => setMode("sandbox")}
        >
          Sandbox
        </button>
        <button type="button" className="life-chess__btn" onClick={() => freshGame()}>
          New Game
        </button>
        <button type="button" className="life-chess__btn" onClick={undo}>
          Undo
        </button>
        <button type="button" className="life-chess__btn" onClick={() => setFlipped((f) => !f)}>
          Flip Board
        </button>
        <button type="button" className="life-chess__btn" onClick={() => setInfoOpen(true)}>
          Info / Pieces &amp; Rules
        </button>
      </div>
      <p className="life-chess__standing">
        The World stands at {levelInfo?.name}. Strategical learning — your life against the World,
        played to the final piece.
      </p>
    </div>
  );
}

export function LifeChessWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow
      id="life-chess"
      title="Life Chess — Your Life Against the World"
      onClose={onClose}
      initialWidth={860}
      initialHeight={760}
    >
      <LifeChessPanel />
    </FloatingWindow>
  );
}
