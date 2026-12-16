export const SIZE = 8;

export type Cell = string | null;
export type Board = Cell[][];
/** Row/column offsets of each filled cell, relative to the piece's top-left. */
export type Shape = readonly (readonly [number, number])[];

export interface Piece {
  id: string;
  shape: Shape;
  color: string;
}

export interface ClearedCell {
  r: number;
  c: number;
  color: string;
}

export interface PlaceResult {
  board: Board;
  cleared: ClearedCell[];
  lines: number;
  points: number;
}

const COLORS = [
  "#e5323f",
  "#d21f8d",
  "#9b21c4",
  "#1fa9dd",
  "#59c926",
  "#ffc21a",
  "#ff8a1f",
] as const;

/**
 * The catalogue is intentionally weighted towards small pieces: 3×3 and long
 * bars on an 8×8 board make a run feel unfair within a few trays.
 */
const SHAPES: Shape[] = [
  // dots and bars
  [[0, 0]],
  [
    [0, 0],
    [0, 1],
  ],
  [
    [0, 0],
    [1, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [0, 3],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
  ],
  // rectangles
  [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  // L / J
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [1, 2],
  ],
  // T
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 0],
  ],
  // S / Z
  [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 2],
  ],
  // plus
  [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 1],
  ],
];

let sequence = 0;

export function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(null));
}

export function shapeSize(shape: Shape): { rows: number; cols: number } {
  let rows = 0;
  let cols = 0;
  for (const [r, c] of shape) {
    rows = Math.max(rows, r + 1);
    cols = Math.max(cols, c + 1);
  }
  return { rows, cols };
}

/** Turn a shape a quarter turn clockwise, keeping it anchored to the top-left. */
export function rotateShape(shape: Shape): Shape {
  const { rows } = shapeSize(shape);
  return shape.map(([r, c]) => [c, rows - 1 - r] as const);
}

export function rotatePiece(piece: Piece): Piece {
  return { ...piece, shape: rotateShape(piece.shape) };
}

export function canPlace(board: Board, shape: Shape, row: number, col: number): boolean {
  return shape.every(([dr, dc]) => {
    const r = row + dr;
    const c = col + dc;
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[r]?.[c] === null;
  });
}

export function anyMove(board: Board, tray: readonly (Piece | null)[]): boolean {
  return tray.some((piece) => piece !== null && canPlaceAnywhere(board, piece.shape));
}

function canPlaceAnywhere(board: Board, shape: Shape): boolean {
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (canPlace(board, shape, r, c)) return true;
    }
  }
  return false;
}

export function place(board: Board, piece: Piece, row: number, col: number): PlaceResult {
  if (!canPlace(board, piece.shape, row, col)) {
    return { board, cleared: [], lines: 0, points: 0 };
  }

  const next = board.map((cells) => [...cells]);
  for (const [dr, dc] of piece.shape) {
    next[row + dr]![col + dc] = piece.color;
  }

  const fullRows = new Set<number>();
  next.forEach((cells, r) => {
    if (cells.every((cell) => cell !== null)) fullRows.add(r);
  });

  const fullCols: number[] = [];
  for (let c = 0; c < SIZE; c += 1) {
    if (next.every((cells) => cells[c] !== null)) fullCols.push(c);
  }

  const cleared: ClearedCell[] = [];
  for (const r of fullRows) {
    for (let c = 0; c < SIZE; c += 1) {
      const color = next[r]![c];
      if (color) cleared.push({ r, c, color });
    }
  }
  for (const c of fullCols) {
    for (let r = 0; r < SIZE; r += 1) {
      if (fullRows.has(r)) continue;
      const color = next[r]![c];
      if (color) cleared.push({ r, c, color });
    }
  }
  for (const { r, c } of cleared) {
    next[r]![c] = null;
  }

  const lines = fullRows.size + fullCols.length;
  const points = piece.shape.length + lines * 10 + Math.max(0, lines - 1) * 15;
  return { board: next, cleared, lines, points };
}

export function randomPiece(rng: () => number = Math.random): Piece {
  const shape = SHAPES[Math.floor(rng() * SHAPES.length)] ?? SHAPES[0]!;
  const color = COLORS[Math.floor(rng() * COLORS.length)] ?? COLORS[0]!;
  sequence += 1;
  return { id: `piece-${sequence}`, shape, color };
}
