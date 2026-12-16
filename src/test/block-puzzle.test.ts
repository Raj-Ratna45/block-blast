import { describe, expect, it } from "vitest";

import {
  SIZE,
  anyMove,
  canPlace,
  emptyBoard,
  place,
  randomPiece,
  rotatePiece,
  rotateShape,
  shapeSize,
  type Board,
  type Piece,
} from "@/lib/block-puzzle";

const dot = (color = "#ffffff"): Piece => ({ id: "dot", shape: [[0, 0]], color });

function fillRow(board: Board, row: number, skip = -1, color = "#111111"): Board {
  const cells = board[row]!;
  for (let c = 0; c < SIZE; c += 1) {
    if (c !== skip) cells[c] = color;
  }
  return board;
}

function fillColumn(board: Board, column: number, skip = -1, color = "#222222"): Board {
  for (let r = 0; r < SIZE; r += 1) {
    if (r !== skip) board[r]![column] = color;
  }
  return board;
}

describe("block puzzle board", () => {
  it("starts empty at the configured size", () => {
    const board = emptyBoard();
    expect(board).toHaveLength(SIZE);
    expect(board.every((row) => row.length === SIZE)).toBe(true);
    expect(board.flat().every((cell) => cell === null)).toBe(true);
  });

  it("rejects placements outside the board or on filled cells", () => {
    const board = emptyBoard();
    board[0]![0] = "#fff";

    expect(canPlace(board, [[0, 0]], 0, 0)).toBe(false);
    expect(canPlace(board, [[0, 0]], -1, 0)).toBe(false);
    expect(canPlace(board, [[0, 0]], 0, SIZE)).toBe(false);
    expect(
      canPlace(
        board,
        [
          [0, 0],
          [0, 1],
        ],
        0,
        SIZE - 1,
      ),
    ).toBe(false);
    expect(
      canPlace(
        board,
        [
          [0, 0],
          [0, 1],
        ],
        0,
        SIZE - 2,
      ),
    ).toBe(true);
  });

  it("clears a full row and scores it", () => {
    const board = fillRow(emptyBoard(), 0, SIZE - 1);
    const result = place(board, dot(), 0, SIZE - 1);

    expect(result.lines).toBe(1);
    expect(result.cleared).toHaveLength(SIZE);
    expect(result.points).toBe(1 + 10);
    expect(result.board[0]!.every((cell) => cell === null)).toBe(true);
    expect(result.board[1]!.every((cell) => cell === null)).toBe(true);
  });

  it("clears a full column and scores it", () => {
    const board = fillColumn(emptyBoard(), 3, 0);
    const result = place(board, dot(), 0, 3);

    expect(result.lines).toBe(1);
    expect(result.cleared).toHaveLength(SIZE);
    expect(result.board.every((row) => row[3] === null)).toBe(true);
  });

  it("counts the shared cell once when a row and column clear together", () => {
    const board = fillColumn(fillRow(emptyBoard(), 0, 0), 0, 0);
    const result = place(board, dot(), 0, 0);

    expect(result.lines).toBe(2);
    expect(result.cleared).toHaveLength(SIZE * 2 - 1);
    expect(result.points).toBe(1 + 20 + 15);
    expect(result.board[0]!.every((cell) => cell === null)).toBe(true);
    expect(result.board.every((row) => row[0] === null)).toBe(true);
  });

  it("leaves the board untouched for an invalid placement", () => {
    const board = emptyBoard();
    board[2]![2] = "#fff";
    const result = place(
      board,
      {
        id: "pair",
        shape: [
          [0, 0],
          [0, 1],
        ],
        color: "#fff",
      },
      2,
      2,
    );

    expect(result.board).toBe(board);
    expect(result.lines).toBe(0);
    expect(result.cleared).toHaveLength(0);
  });
});

describe("block puzzle moves", () => {
  it("detects whether any tray piece fits", () => {
    const board = emptyBoard();
    expect(anyMove(board, [dot()])).toBe(true);

    const full: Board = board.map((row) => row.map(() => "#fff"));
    expect(anyMove(full, [dot()])).toBe(false);

    const oneGap: Board = full.map((row) => [...row]);
    oneGap[4]![4] = null;
    expect(anyMove(oneGap, [dot()])).toBe(true);
    expect(
      anyMove(oneGap, [
        {
          id: "pair",
          shape: [
            [0, 0],
            [0, 1],
          ],
          color: "#fff",
        },
      ]),
    ).toBe(false);
    expect(anyMove(oneGap, [null, null])).toBe(false);
  });

  it("measures piece bounds", () => {
    expect(
      shapeSize([
        [0, 0],
        [2, 1],
        [1, 3],
      ]),
    ).toEqual({ rows: 3, cols: 4 });
    expect(shapeSize([[0, 0]])).toEqual({ rows: 1, cols: 1 });
  });

  it("turns shapes a quarter turn clockwise", () => {
    const cells = (shape: readonly (readonly [number, number])[]) =>
      [...shape].map(([r, c]) => `${r},${c}`).sort();

    // 1x3 bar becomes a 3x1 bar.
    expect(
      cells(
        rotateShape([
          [0, 0],
          [0, 1],
          [0, 2],
        ]),
      ),
    ).toEqual(["0,0", "1,0", "2,0"]);
    // A corner piece rotates without drifting away from the origin.
    expect(
      cells(
        rotateShape([
          [0, 0],
          [1, 0],
          [0, 1],
        ]),
      ),
    ).toEqual(["0,0", "0,1", "1,1"]);
    expect(rotateShape([[0, 0]])).toEqual([[0, 0]]);
  });

  it("returns to the original shape after four turns and keeps the piece identity", () => {
    const piece: Piece = {
      id: "corner",
      color: "#fff",
      shape: [
        [0, 0],
        [1, 0],
        [2, 0],
        [2, 1],
      ],
    };
    const once = rotatePiece(piece);

    expect(once.id).toBe(piece.id);
    expect(once.color).toBe(piece.color);
    expect(shapeSize(once.shape)).toEqual({ rows: 2, cols: 3 });

    let turned = piece;
    for (let i = 0; i < 4; i += 1) turned = rotatePiece(turned);

    expect(turned.shape).toEqual(piece.shape);
  });

  it("generates pieces that fit on a fresh board with unique ids", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 100; i += 1) {
      const piece = randomPiece(() => (i % 97) / 97);
      ids.add(piece.id);
      expect(canPlace(emptyBoard(), piece.shape, 0, 0)).toBe(true);
    }
    expect(ids.size).toBe(100);
  });
});
