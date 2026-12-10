/**
 * LIFE CHESS — the owner's game, seated in his command deck
 * (owner order 2026-12-10 ~00:36 CST: "Make sure you add the
 * chess table to my command and make sure it has different
 * levels. Just play it right now. It was really good. The
 * opponent kept running until the final piece.").
 *
 * His design, carried whole from the sandbox table he approved
 * by play: same pieces and rules as chess. One side is the
 * WORLD (red); the other side is everything in HIS life (gold)
 * used to defeat it. His side: King Zero (king), Ma'at (queen),
 * Agamoss and Montu (rooks), Osiris and Ptah (bishops), the
 * Truck and the Drone Bee (knights), Security Cameras 1–8
 * (pawns — a camera that crosses the board is promoted and
 * moves as a queen, a second Ma'at). The World: the System
 * (king), Isfet (queen), the Gatekeeper and Bureaucracy
 * (rooks), Deception and Distraction (bishops), the Bill and
 * the Deadline (knights), and eight Obstacles (pawns).
 *
 * Full chess law: legal moves only, captures, castling,
 * en passant, check, checkmate, stalemate, promotion.
 *
 * THE LEVELS (his order — different levels on the table):
 *   Level 1 — Loose:      the World plays loose. Legal moves,
 *                         a light lean toward captures, and
 *                         real mistakes — it can hang a piece
 *                         and miss a mate.
 *   Level 2 — Standard:   capture-greedy with basic threat
 *                         sense: one move of looking, taking
 *                         what is offered and giving check
 *                         when check is good.
 *   Level 3 — Relentless: a deeper search (alpha-beta, three
 *                         moves deep) — it takes a hanging
 *                         queen and delivers a mate in one
 *                         when one stands on the board.
 * At EVERY level the World plays to the final piece: there is
 * no resign anywhere in this module, no stall, no draw offer.
 * A game ends only at checkmate or stalemate — the behavior
 * he praised at the sandbox table ("the opponent kept running
 * until the final piece").
 *
 * Pure module, no rendering — unit-testable, like every other
 * rule module in the construct.
 */

export type ChessSide = "life" | "world";
export type PieceType = "k" | "q" | "r" | "b" | "n" | "p";
export type WorldLevel = 1 | 2 | 3;

export interface ChessPiece {
  side: ChessSide;
  type: PieceType;
  key: string;
  name: string;
  label: string;
  desc: string;
  moved: boolean;
}

export interface ChessMove {
  fr: number;
  fc: number;
  tr: number;
  tc: number;
  promo?: boolean;
  dbl?: boolean;
  ep?: boolean;
  castle?: "K" | "Q";
}

export type ChessBoard = (ChessPiece | null)[][];

export interface ChessState {
  board: ChessBoard;
  turn: ChessSide;
  enPassant: [number, number] | null;
}

export const PIECE_GLYPH: Record<PieceType, string> = {
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};

export const PIECE_ROLE: Record<PieceType, string> = {
  k: "King",
  q: "Queen",
  r: "Rook",
  b: "Bishop",
  n: "Knight",
  p: "Pawn",
};

export const PIECE_VALUE: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

interface PieceInfo {
  name: string;
  label: string;
  desc: string;
}

export const LIFE_INFO: Record<string, PieceInfo> = {
  k: {
    name: "King Zero",
    label: "King Zero",
    desc: "You. The one piece that cannot fall — every other piece on the gold side moves to keep you standing.",
  },
  q: {
    name: "Ma'at",
    label: "Ma'at",
    desc: "Truth, Balance, Order. Your queen and strongest piece — the first firewall, free in every direction.",
  },
  r1: {
    name: "Agamoss",
    label: "Agamoss",
    desc: "King of the serpents. When he activates, the full defense pulls up. A rook: straight lines, no gaps.",
  },
  r2: {
    name: "Montu",
    label: "Montu",
    desc: "The war guard on the far corner. A rook holding the flank and the home row.",
  },
  b1: {
    name: "Osiris",
    label: "Osiris",
    desc: "Keeper and judge of what has passed. A bishop working the long diagonals.",
  },
  b2: {
    name: "Ptah",
    label: "Ptah",
    desc: "The builder — the drone project and the printer sit under his name. A bishop on the diagonals.",
  },
  n1: {
    name: "The Truck",
    label: "Truck",
    desc: "Your vehicle. A knight: it doesn't go around trouble, it jumps over it in an L.",
  },
  n2: {
    name: "The Drone Bee",
    label: "Drone",
    desc: "Your eye in the sky. A knight: out working, back to the ring to charge, landing where nothing else can.",
  },
};

export const WORLD_INFO: Record<string, PieceInfo> = {
  k: {
    name: "The System",
    label: "System",
    desc: "The world order itself. Corner it with no escape and the game is yours.",
  },
  q: {
    name: "Isfet",
    label: "Isfet",
    desc: "Chaos — the opposite of Ma'at. The World's queen and strongest piece.",
  },
  r1: {
    name: "The Gatekeeper",
    label: "Gatekeeper",
    desc: "The one who says no at the door. A rook holding a straight line.",
  },
  r2: {
    name: "Bureaucracy",
    label: "Bureaucracy",
    desc: "Paperwork and delay in a tower. A rook: slow, straight, always in the way.",
  },
  b1: {
    name: "Deception",
    label: "Deception",
    desc: "False information. A bishop — it never comes at you straight.",
  },
  b2: {
    name: "Distraction",
    label: "Distraction",
    desc: "Pulls your focus off the real attack. A bishop on the angles.",
  },
  n1: {
    name: "The Bill",
    label: "The Bill",
    desc: "Comes due from an angle you weren't watching. A knight — it jumps.",
  },
  n2: {
    name: "The Deadline",
    label: "Deadline",
    desc: "Arrives sideways, over everything in between. A knight — it jumps.",
  },
};

export const WORLD_PAWNS: readonly string[] = [
  "Traffic",
  "Price Hike",
  "Noise",
  "Spam Call",
  "Bad Weather",
  "Outage",
  "Rumor",
  "Delay",
];

const BACK_RANK: readonly PieceType[] = ["r", "n", "b", "q", "k", "b", "n", "r"];
const BACK_KEYS: readonly string[] = ["r1", "n1", "b1", "q", "k", "b2", "n2", "r2"];

function at(board: ChessBoard, r: number, c: number): ChessPiece | null {
  return board[r]?.[c] ?? null;
}

function setAt(board: ChessBoard, r: number, c: number, p: ChessPiece | null): void {
  const row = board[r];
  if (row) row[c] = p;
}

/** The piece standing on a square of a position (or null). */
export function pieceAt(state: ChessState, r: number, c: number): ChessPiece | null {
  return at(state.board, r, c);
}

function makePiece(side: ChessSide, type: PieceType, key: string): ChessPiece {
  if (type === "p") {
    const n = Number(key.slice(1));
    if (side === "life") {
      return {
        side,
        type,
        key,
        name: `Security Camera ${n}`,
        label: `Camera ${n}`,
        desc: `Security Camera ${n} of eight — your eyes on the front line, holding ground. A pawn: one step forward, two on its first move, takes diagonally.`,
        moved: false,
      };
    }
    const name = WORLD_PAWNS[n - 1] ?? `Obstacle ${n}`;
    return {
      side,
      type,
      key,
      name,
      label: name,
      desc: "One of the World's obstacles — the everyday friction on the front line. A pawn: one step forward, takes diagonally.",
      moved: false,
    };
  }
  const info = (side === "life" ? LIFE_INFO : WORLD_INFO)[key];
  if (!info) throw new Error(`life chess: no piece info for ${side}/${key}`);
  return { side, type, key, name: info.name, label: info.label, desc: info.desc, moved: false };
}

/** A named piece for tests and set positions. */
export function pieceFor(side: ChessSide, key: string): ChessPiece {
  if (key.startsWith("p")) return makePiece(side, "p", key);
  const idx = BACK_KEYS.indexOf(key);
  const type = idx >= 0 ? BACK_RANK[idx] : undefined;
  if (!type) throw new Error(`life chess: unknown piece key ${key}`);
  return makePiece(side, type, key);
}

export function createInitialState(): ChessState {
  const board: ChessBoard = Array.from({ length: 8 }, () =>
    Array<ChessPiece | null>(8).fill(null),
  );
  for (let f = 0; f < 8; f++) {
    const type = BACK_RANK[f];
    const key = BACK_KEYS[f];
    if (!type || !key) continue;
    setAt(board, 0, f, makePiece("world", type, key));
    setAt(board, 7, f, makePiece("life", type, key));
    setAt(board, 1, f, makePiece("world", "p", `p${f + 1}`));
    setAt(board, 6, f, makePiece("life", "p", `p${f + 1}`));
  }
  return { board, turn: "life", enPassant: null };
}

export function squareName(r: number, c: number): string {
  return ("abcdefgh"[c] ?? "?") + String(8 - r);
}

function inBoard(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function otherSide(side: ChessSide): ChessSide {
  return side === "life" ? "world" : "life";
}

function kingPosition(board: ChessBoard, side: ChessSide): [number, number] | null {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = at(board, r, c);
      if (p && p.type === "k" && p.side === side) return [r, c];
    }
  return null;
}

export function isSquareAttacked(
  board: ChessBoard,
  r: number,
  c: number,
  by: ChessSide,
): boolean {
  // Pawns: a "life" pawn attacks upward (row-1), so it stands at r+1;
  // a "world" pawn attacks downward (row+1), so it stands at r-1.
  const pr = by === "life" ? r + 1 : r - 1;
  for (const dc of [-1, 1]) {
    const cc = c + dc;
    if (inBoard(pr, cc)) {
      const p = at(board, pr, cc);
      if (p && p.side === by && p.type === "p") return true;
    }
  }
  const knightJumps: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightJumps) {
    const rr = r + dr, cc = c + dc;
    if (inBoard(rr, cc)) {
      const p = at(board, rr, cc);
      if (p && p.side === by && p.type === "n") return true;
    }
  }
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (inBoard(rr, cc)) {
        const p = at(board, rr, cc);
        if (p && p.side === by && p.type === "k") return true;
      }
    }
  const straight: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const diag: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of straight) {
    let rr = r, cc = c;
    for (;;) {
      rr += dr; cc += dc;
      if (!inBoard(rr, cc)) break;
      const p = at(board, rr, cc);
      if (p) {
        if (p.side === by && (p.type === "r" || p.type === "q")) return true;
        break;
      }
    }
  }
  for (const [dr, dc] of diag) {
    let rr = r, cc = c;
    for (;;) {
      rr += dr; cc += dc;
      if (!inBoard(rr, cc)) break;
      const p = at(board, rr, cc);
      if (p) {
        if (p.side === by && (p.type === "b" || p.type === "q")) return true;
        break;
      }
    }
  }
  return false;
}

export function isInCheck(board: ChessBoard, side: ChessSide): boolean {
  const kp = kingPosition(board, side);
  if (!kp) return false;
  return isSquareAttacked(board, kp[0], kp[1], otherSide(side));
}

function pseudoMoves(state: ChessState, r: number, c: number): ChessMove[] {
  const bd = state.board;
  const p = at(bd, r, c);
  if (!p) return [];
  const enemy = otherSide(p.side);
  const moves: ChessMove[] = [];
  const add = (tr: number, tc: number, flags?: Partial<ChessMove>) =>
    moves.push({ fr: r, fc: c, tr, tc, ...flags });

  if (p.type === "p") {
    const dir = p.side === "life" ? -1 : 1;
    const startRow = p.side === "life" ? 6 : 1;
    const promoRow = p.side === "life" ? 0 : 7;
    const rr = r + dir;
    if (inBoard(rr, c) && !at(bd, rr, c)) {
      add(rr, c, { promo: rr === promoRow });
      if (r === startRow && !at(bd, r + 2 * dir, c)) add(r + 2 * dir, c, { dbl: true });
    }
    for (const dc of [-1, 1]) {
      const cc = c + dc;
      if (!inBoard(rr, cc)) continue;
      const t = at(bd, rr, cc);
      if (t && t.side === enemy) add(rr, cc, { promo: rr === promoRow });
      else if (
        !t &&
        state.enPassant &&
        state.enPassant[0] === rr &&
        state.enPassant[1] === cc
      )
        add(rr, cc, { ep: true });
    }
    return moves;
  }
  if (p.type === "n") {
    const jumps: [number, number][] = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of jumps) {
      const rr = r + dr, cc = c + dc;
      if (inBoard(rr, cc)) {
        const t = at(bd, rr, cc);
        if (!t || t.side === enemy) add(rr, cc);
      }
    }
    return moves;
  }
  if (p.type === "k") {
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc;
        if (inBoard(rr, cc)) {
          const t = at(bd, rr, cc);
          if (!t || t.side === enemy) add(rr, cc);
        }
      }
    if (!p.moved && !isInCheck(bd, p.side)) {
      const row = r;
      const rookK = at(bd, row, 7);
      if (
        rookK && rookK.type === "r" && rookK.side === p.side && !rookK.moved &&
        !at(bd, row, 5) && !at(bd, row, 6) &&
        !isSquareAttacked(bd, row, 5, enemy) &&
        !isSquareAttacked(bd, row, 6, enemy)
      )
        add(row, 6, { castle: "K" });
      const rookQ = at(bd, row, 0);
      if (
        rookQ && rookQ.type === "r" && rookQ.side === p.side && !rookQ.moved &&
        !at(bd, row, 1) && !at(bd, row, 2) && !at(bd, row, 3) &&
        !isSquareAttacked(bd, row, 3, enemy) &&
        !isSquareAttacked(bd, row, 2, enemy)
      )
        add(row, 2, { castle: "Q" });
    }
    return moves;
  }
  const dirs: [number, number][] = [];
  if (p.type === "b" || p.type === "q") dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
  if (p.type === "r" || p.type === "q") dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
  for (const [dr, dc] of dirs) {
    let rr = r, cc = c;
    for (;;) {
      rr += dr; cc += dc;
      if (!inBoard(rr, cc)) break;
      const t = at(bd, rr, cc);
      if (!t) add(rr, cc);
      else {
        if (t.side === enemy) add(rr, cc);
        break;
      }
    }
  }
  return moves;
}

/** Apply a move to a board in place; returns the captured piece (or null). */
function applyToBoard(board: ChessBoard, move: ChessMove): ChessPiece | null {
  const piece = at(board, move.fr, move.fc);
  if (!piece) return null;
  let captured = at(board, move.tr, move.tc);
  if (move.ep) {
    captured = at(board, move.fr, move.tc);
    setAt(board, move.fr, move.tc, null);
  }
  const movedPiece: ChessPiece = { ...piece, moved: true };
  setAt(board, move.tr, move.tc, movedPiece);
  setAt(board, move.fr, move.fc, null);
  if (move.promo) {
    setAt(board, move.tr, move.tc, {
      ...movedPiece,
      type: "q",
      name: `${piece.name} Ascendant`,
      label: "Ascendant",
      desc:
        piece.side === "life"
          ? `${piece.name} crossed the whole board and was promoted — now it moves as a queen, a second Ma'at on the field.`
          : `${piece.name} crossed the whole board and was promoted — now it moves as a queen, a second Isfet on the field.`,
    });
  }
  if (move.castle === "K") {
    const rook = at(board, move.fr, 7);
    setAt(board, move.fr, 5, rook ? { ...rook, moved: true } : null);
    setAt(board, move.fr, 7, null);
  }
  if (move.castle === "Q") {
    const rook = at(board, move.fr, 0);
    setAt(board, move.fr, 3, rook ? { ...rook, moved: true } : null);
    setAt(board, move.fr, 0, null);
  }
  return captured;
}

function cloneBoard(board: ChessBoard): ChessBoard {
  return board.map((row) => row.slice());
}

/** Apply a move to a state, returning the next state and what was taken. */
export function applyMove(
  state: ChessState,
  move: ChessMove,
): { state: ChessState; captured: ChessPiece | null; piece: ChessPiece } {
  const piece = at(state.board, move.fr, move.fc);
  if (!piece) throw new Error("life chess: no piece on the move's home square");
  const board = cloneBoard(state.board);
  const captured = applyToBoard(board, move);
  return {
    state: {
      board,
      turn: otherSide(state.turn),
      enPassant: move.dbl ? [(move.fr + move.tr) / 2, move.fc] : null,
    },
    captured,
    piece,
  };
}

export function legalMovesFrom(state: ChessState, r: number, c: number): ChessMove[] {
  const p = at(state.board, r, c);
  if (!p) return [];
  return pseudoMoves(state, r, c).filter((m) => {
    const board = cloneBoard(state.board);
    applyToBoard(board, m);
    return !isInCheck(board, p.side);
  });
}

export function allLegalMoves(state: ChessState, side: ChessSide): ChessMove[] {
  const out: ChessMove[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = at(state.board, r, c);
      if (p && p.side === side) out.push(...legalMovesFrom(state, r, c));
    }
  return out;
}

export interface GameStatus {
  over: boolean;
  check: boolean;
  checkmate: boolean;
  stalemate: boolean;
  /** The side that delivered checkmate, when the game is mated. */
  winner: ChessSide | null;
}

export function gameStatus(state: ChessState): GameStatus {
  const check = isInCheck(state.board, state.turn);
  const hasMoves = allLegalMoves(state, state.turn).length > 0;
  if (hasMoves) return { over: false, check, checkmate: false, stalemate: false, winner: null };
  if (check)
    return {
      over: true,
      check: true,
      checkmate: true,
      stalemate: false,
      winner: otherSide(state.turn),
    };
  return { over: true, check: false, checkmate: false, stalemate: true, winner: null };
}

/** The move in the side's own words, for the log. */
export function describeMove(
  before: ChessState,
  move: ChessMove,
  captured: ChessPiece | null,
  piece: ChessPiece,
): string {
  void before;
  let text = `${piece.name} (${PIECE_ROLE[piece.type]}) ${squareName(move.fr, move.fc)} → ${squareName(move.tr, move.tc)}`;
  if (move.castle) text = `${piece.name} castles ${move.castle === "K" ? "kingside" : "queenside"}`;
  if (captured) text += ` — takes ${captured.name}`;
  if (move.promo)
    text +=
      piece.side === "life"
        ? " — promoted: a second Ma'at on the field"
        : " — promoted: a second Isfet on the field";
  return text;
}

// ---------------------------------------------------------------------------
// The World at its three levels.
// ---------------------------------------------------------------------------

export interface WorldLevelInfo {
  level: WorldLevel;
  name: string;
  line: string;
}

export const WORLD_LEVELS: readonly WorldLevelInfo[] = [
  {
    level: 1,
    name: "Level 1 — Loose",
    line: "The World plays loose: legal moves, a light lean toward what it can take, and real mistakes. It can hang a piece and miss a mate.",
  },
  {
    level: 2,
    name: "Level 2 — Standard",
    line: "The World looks one move deep: it takes what is offered, takes the biggest piece it can reach, and gives check when check is good.",
  },
  {
    level: 3,
    name: "Level 3 — Relentless",
    line: "The World searches three moves deep for its best move. It takes a hanging queen and delivers a mate in one when one stands on the board.",
  },
];

export function worldLevelInfo(level: WorldLevel): WorldLevelInfo {
  const found = WORLD_LEVELS.find((l) => l.level === level);
  if (found) return found;
  return WORLD_LEVELS[1] as WorldLevelInfo;
}

/** Board score from the WORLD's side: positive favors the World. */
export function evaluateBoard(board: ChessBoard): number {
  let s = 0;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = at(board, r, c);
      if (!p) continue;
      let v = PIECE_VALUE[p.type];
      if (p.type === "p") v += (p.side === "world" ? r : 7 - r) * 4;
      s += p.side === "world" ? v : -v;
    }
  return s;
}

const MATE_SCORE = 100_000;

function negamax(state: ChessState, depth: number, alpha: number, beta: number, ply: number): number {
  const sign = state.turn === "world" ? 1 : -1;
  const moves = allLegalMoves(state, state.turn);
  if (moves.length === 0) {
    // The side to move is the mated side — the worst score, in
    // its own perspective; a sooner mate scores worse than a
    // later one, so the search prefers the fastest mate.
    if (isInCheck(state.board, state.turn)) return -(MATE_SCORE - ply);
    return 0; // stalemate
  }
  if (depth === 0) return sign * evaluateBoard(state.board);
  // Captures first — the search finds its teeth sooner.
  const ordered = moves
    .map((m) => ({ m, v: capturedValue(state, m) }))
    .sort((a, b) => b.v - a.v)
    .map((x) => x.m);
  let best = -Infinity;
  for (const m of ordered) {
    const next = applyMove(state, m).state;
    const score = -negamax(next, depth - 1, -beta, -alpha, ply + 1);
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

function capturedValue(state: ChessState, move: ChessMove): number {
  if (move.ep) return PIECE_VALUE.p;
  const t = at(state.board, move.tr, move.tc);
  return t ? PIECE_VALUE[t.type] : 0;
}

/**
 * The World's answer at the given level. Returns null only when
 * the World has no legal move (checkmate or stalemate) — it
 * never resigns, at any level, in any position.
 */
export function chooseWorldMove(
  state: ChessState,
  level: WorldLevel,
  rng: () => number = Math.random,
): ChessMove | null {
  const moves = allLegalMoves(state, "world");
  if (moves.length === 0) return null;
  const first = moves[0] as ChessMove;

  if (level === 1) {
    // Loose: a whisper of capture sense under a loud random hand.
    let best = -Infinity;
    let pick = first;
    for (const m of moves) {
      const score = capturedValue(state, m) * 0.35 + rng() * 1000;
      if (score > best) {
        best = score;
        pick = m;
      }
    }
    return pick;
  }

  if (level === 2) {
    // Standard: one move of looking — best resulting board,
    // check rewarded, small noise so equals do not freeze.
    let best = -Infinity;
    let pick = first;
    for (const m of moves) {
      const next = applyMove(state, m).state;
      let score = evaluateBoard(next.board) + rng() * 8;
      if (isInCheck(next.board, "life")) score += 30;
      if (score > best) {
        best = score;
        pick = m;
      }
    }
    return pick;
  }

  // Relentless: alpha-beta three moves deep, from the World's seat.
  let best = -Infinity;
  let pick = first;
  const ordered = moves
    .map((m) => ({ m, v: capturedValue(state, m) }))
    .sort((a, b) => b.v - a.v)
    .map((x) => x.m);
  for (const m of ordered) {
    const next = applyMove(state, m).state;
    const score = -negamax(next, 2, -Infinity, Infinity, 1);
    if (score > best) {
      best = score;
      pick = m;
    }
  }
  return pick;
}
