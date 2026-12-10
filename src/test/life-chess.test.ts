/**
 * LIFE CHESS — the law of the table (owner order 2026-12-10).
 * Pins: the lineup is his, the chess law is whole (legal
 * moves, castling, en passant, promotion, checkmate), the
 * three World levels behave distinctly (Relentless takes a
 * hanging queen and delivers a mate in one that Loose, played
 * flat, walks past), and the World never resigns at any level.
 */
import { describe, expect, it } from "vitest";
import {
  allLegalMoves,
  applyMove,
  chooseWorldMove,
  createInitialState,
  describeMove,
  gameStatus,
  isInCheck,
  legalMovesFrom,
  pieceAt,
  pieceFor,
  type ChessMove,
  type ChessPiece,
  type ChessState,
} from "../avatar/lifeChess";

function findMove(state: ChessState, fr: number, fc: number, tr: number, tc: number): ChessMove {
  const m = allLegalMoves(state, state.turn).find(
    (x) => x.fr === fr && x.fc === fc && x.tr === tr && x.tc === tc,
  );
  if (!m) throw new Error(`no legal move ${fr},${fc} -> ${tr},${tc}`);
  return m;
}

function play(state: ChessState, fr: number, fc: number, tr: number, tc: number): ChessState {
  return applyMove(state, findMove(state, fr, fc, tr, tc)).state;
}

function emptyState(turn: ChessState["turn"]): ChessState {
  return {
    board: Array.from({ length: 8 }, () => Array<ChessPiece | null>(8).fill(null)),
    turn,
    enPassant: null,
  };
}

function place(state: ChessState, piece: ChessPiece, r: number, c: number): ChessState {
  const row = state.board[r];
  if (row) row[c] = piece;
  return state;
}

describe("life chess — the lineup is his", () => {
  it("seats his life against the World, named piece for named piece", () => {
    const s = createInitialState();
    expect(pieceAt(s, 7, 4)?.name).toBe("King Zero");
    expect(pieceAt(s, 7, 3)?.name).toBe("Ma'at");
    expect(pieceAt(s, 7, 0)?.name).toBe("Agamoss");
    expect(pieceAt(s, 7, 7)?.name).toBe("Montu");
    expect(pieceAt(s, 7, 2)?.name).toBe("Osiris");
    expect(pieceAt(s, 7, 5)?.name).toBe("Ptah");
    expect(pieceAt(s, 7, 1)?.name).toBe("The Truck");
    expect(pieceAt(s, 7, 6)?.name).toBe("The Drone Bee");
    for (let f = 0; f < 8; f++) {
      expect(pieceAt(s, 6, f)?.name).toBe(`Security Camera ${f + 1}`);
    }
    expect(pieceAt(s, 0, 4)?.name).toBe("The System");
    expect(pieceAt(s, 0, 3)?.name).toBe("Isfet");
    expect(pieceAt(s, 0, 0)?.name).toBe("The Gatekeeper");
    expect(pieceAt(s, 0, 7)?.name).toBe("Bureaucracy");
    expect(pieceAt(s, 0, 2)?.name).toBe("Deception");
    expect(pieceAt(s, 0, 5)?.name).toBe("Distraction");
    expect(pieceAt(s, 0, 1)?.name).toBe("The Bill");
    expect(pieceAt(s, 0, 6)?.name).toBe("The Deadline");
    expect(pieceAt(s, 1, 0)?.name).toBe("Traffic");
    expect(pieceAt(s, 1, 7)?.name).toBe("Delay");
    let count = 0;
    for (const row of s.board) for (const p of row) if (p) count++;
    expect(count).toBe(32);
    expect(s.turn).toBe("life");
  });

  it("opens with the full twenty legal moves of chess", () => {
    const s = createInitialState();
    expect(allLegalMoves(s, "life")).toHaveLength(20);
  });
});

describe("life chess — the law is whole", () => {
  it("filters a move that would leave the king in check", () => {
    // Life king e1, life rook e2 pinned to the king by a world
    // rook on e8: the rook may move along the e-file only.
    const s = emptyState("life");
    place(s, pieceFor("life", "k"), 7, 4);
    place(s, pieceFor("life", "r1"), 6, 4);
    place(s, pieceFor("world", "k"), 0, 0);
    place(s, pieceFor("world", "r1"), 0, 4);
    const moves = legalMovesFrom(s, 6, 4);
    expect(moves.length).toBeGreaterThan(0);
    expect(moves.every((m) => m.tc === 4)).toBe(true);
  });

  it("castles kingside when the road is clear and safe", () => {
    const s = emptyState("life");
    place(s, pieceFor("life", "k"), 7, 4);
    place(s, pieceFor("life", "r2"), 7, 7);
    place(s, pieceFor("world", "k"), 0, 0);
    const moves = legalMovesFrom(s, 7, 4);
    const castle = moves.find((m) => m.castle === "K");
    expect(castle).toBeTruthy();
    const next = applyMove(s, castle as ChessMove).state;
    expect(pieceAt(next, 7, 6)?.type).toBe("k");
    expect(pieceAt(next, 7, 5)?.type).toBe("r");
  });

  it("takes en passant and removes the passed pawn", () => {
    let s = createInitialState();
    s = play(s, 6, 4, 4, 4); // Camera 5 e2→e4
    s = play(s, 1, 0, 2, 0); // Traffic a7→a6
    s = play(s, 4, 4, 3, 4); // Camera 5 e4→e5
    s = play(s, 1, 3, 3, 3); // Spam Call d7→d5
    const epMove = allLegalMoves(s, "life").find(
      (m) => m.fr === 3 && m.fc === 4 && m.tr === 2 && m.tc === 3 && m.ep,
    );
    expect(epMove).toBeTruthy();
    const { state: next, captured } = applyMove(s, epMove as ChessMove);
    expect(captured?.name).toBe("Spam Call");
    expect(pieceAt(next, 2, 3)?.name).toBe("Security Camera 5");
    expect(pieceAt(next, 3, 3)).toBeNull();
  });

  it("promotes a camera that crosses the board into a second Ma'at", () => {
    const s = emptyState("life");
    place(s, pieceFor("life", "k"), 7, 4);
    place(s, pieceFor("world", "k"), 0, 7);
    place(s, pieceFor("life", "p3"), 1, 2);
    const move = findMove(s, 1, 2, 0, 2);
    expect(move.promo).toBe(true);
    const next = applyMove(s, move).state;
    expect(pieceAt(next, 0, 2)?.type).toBe("q");
    expect(pieceAt(next, 0, 2)?.name).toBe("Security Camera 3 Ascendant");
    expect(pieceAt(next, 0, 2)?.desc).toContain("second Ma'at");
  });

  it("calls checkmate by its name — the fool's mate line", () => {
    let s = createInitialState();
    s = play(s, 6, 5, 5, 5); // Camera 6 f2→f3
    s = play(s, 1, 4, 3, 4); // West Africa pawn e7→e5
    s = play(s, 6, 6, 4, 6); // Camera 7 g2→g4
    s = play(s, 0, 3, 4, 7); // Isfet d8→h4
    const status = gameStatus(s);
    expect(status.over).toBe(true);
    expect(status.checkmate).toBe(true);
    expect(status.winner).toBe("world");
    expect(isInCheck(s.board, "life")).toBe(true);
  });
});

describe("life chess — the World's levels", () => {
  /** World to move; Ma'at hangs on d1 under Isfet's open file. */
  function hangingQueen(): ChessState {
    const s = emptyState("world");
    place(s, pieceFor("world", "k"), 0, 4);
    place(s, pieceFor("world", "q"), 3, 3); // Isfet d5
    place(s, pieceFor("life", "k"), 7, 6);
    place(s, pieceFor("life", "q"), 7, 3); // Ma'at d1, hanging
    return s;
  }

  /** World to move; Ra1 is mate in one, and two pawn captures beg louder. */
  function mateInOne(): ChessState {
    const s = emptyState("world");
    place(s, pieceFor("world", "k"), 0, 4);
    place(s, pieceFor("world", "r1"), 6, 0); // Gatekeeper a2
    place(s, pieceFor("world", "b1"), 5, 2); // Deception c3
    place(s, pieceFor("life", "k"), 7, 7); // King Zero h1
    place(s, pieceFor("life", "p7"), 6, 6); // Camera 7 g2
    place(s, pieceFor("life", "p8"), 6, 7); // Camera 8 h2
    place(s, pieceFor("life", "p2"), 6, 1); // Camera 2 b2
    return s;
  }

  it("Level 3 takes the hanging queen", () => {
    const s = hangingQueen();
    const move = chooseWorldMove(s, 3);
    expect(move).not.toBeNull();
    const { captured } = applyMove(s, move as ChessMove);
    expect(captured?.name).toBe("Ma'at");
  });

  it("Level 2 takes the hanging queen too — greed is its law", () => {
    const s = hangingQueen();
    const move = chooseWorldMove(s, 2, () => 0.5);
    expect(move).not.toBeNull();
    const { captured } = applyMove(s, move as ChessMove);
    expect(captured?.name).toBe("Ma'at");
  });

  it("Level 3 delivers the mate in one", () => {
    const s = mateInOne();
    const move = chooseWorldMove(s, 3);
    expect(move).not.toBeNull();
    const next = applyMove(s, move as ChessMove).state;
    const status = gameStatus(next);
    expect(status.checkmate).toBe(true);
    expect(status.winner).toBe("world");
  });

  it("Level 1, played flat, walks past the mate and takes a pawn instead", () => {
    const s = mateInOne();
    // rng pinned flat: every random term equal, so Loose's only
    // voice is its light capture lean — and both pawn captures
    // outscore the quiet mating move.
    const move = chooseWorldMove(s, 1, () => 0.5);
    expect(move).not.toBeNull();
    const { state: next, captured } = applyMove(s, move as ChessMove);
    expect(captured?.type).toBe("p");
    expect(gameStatus(next).checkmate).toBe(false);
  });

  it("the World never resigns — down to a bare king against a full side, it still moves", () => {
    const s = emptyState("world");
    place(s, pieceFor("world", "k"), 0, 4);
    place(s, pieceFor("life", "k"), 7, 4);
    place(s, pieceFor("life", "q"), 6, 0);
    place(s, pieceFor("life", "r1"), 6, 1);
    place(s, pieceFor("life", "r2"), 6, 2);
    for (const level of [1, 2, 3] as const) {
      const move = chooseWorldMove(s, level, () => 0.5);
      expect(move).not.toBeNull();
      expect(allLegalMoves(s, "world")).toContainEqual(move);
    }
  });

  it("a scripted game at Level 2 runs moves on both sides, in the pieces' names", () => {
    // His scripted opening: Camera 5 forward two, the Truck out,
    // Camera 4 forward two — the World answers each at Level 2.
    const script: [number, number, number, number][] = [
      [6, 4, 4, 4], // Security Camera 5 e2→e4
      [7, 6, 5, 5], // The Drone Bee g1→f3
      [6, 3, 4, 3], // Security Camera 4 d2→d4
    ];
    let s = createInitialState();
    const spoken: string[] = [];
    for (const [fr, fc, tr, tc] of script) {
      const mine = findMove(s, fr, fc, tr, tc);
      const played = applyMove(s, mine);
      spoken.push(describeMove(s, mine, played.captured, played.piece));
      s = played.state;
      const answer = chooseWorldMove(s, 2, () => 0.5);
      expect(answer).not.toBeNull();
      const reply = applyMove(s, answer as ChessMove);
      expect(reply.piece.side).toBe("world");
      spoken.push(describeMove(s, answer as ChessMove, reply.captured, reply.piece));
      s = reply.state;
      expect(gameStatus(s).over).toBe(false);
    }
    expect(spoken[0]).toContain("Security Camera 5 (Pawn) e2 → e4");
    expect(spoken[2]).toContain("The Drone Bee (Knight) g1 → f3");
    expect(spoken.filter((t) => t.includes("(Pawn)") || t.includes("(Knight)"))).toHaveLength(6);
  });

  it("from the opening, every level answers with a legal move", () => {
    const s = createInitialState();
    s.turn = "world";
    for (const level of [1, 2, 3] as const) {
      const move = chooseWorldMove(s, level, () => 0.5);
      expect(move).not.toBeNull();
      expect(allLegalMoves(s, "world")).toContainEqual(move);
    }
  });
});
