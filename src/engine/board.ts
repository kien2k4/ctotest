import { Board, SIZE, BOX_SIZE } from './types';

export function createEmptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => 0));
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.slice());
}

export function boardsEqual(a: Board, b: Board): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
}

export function isValidMove(board: Board, row: number, col: number, val: number): boolean {
  if (val < 1 || val > 9) return false;

  for (let i = 0; i < SIZE; i++) {
    if (board[row][i] === val) return false;
    if (board[i][col] === val) return false;
  }

  const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
  for (let r = 0; r < BOX_SIZE; r++) {
    for (let c = 0; c < BOX_SIZE; c++) {
      if (board[boxRow + r][boxCol + c] === val) return false;
    }
  }

  return true;
}

export function isSolved(board: Board): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const val = board[r][c];
      if (val < 1 || val > 9) return false;
      // Temporarily clear to validate uniqueness
      board[r][c] = 0;
      const valid = isValidMove(board, r, c, val);
      board[r][c] = val;
      if (!valid) return false;
    }
  }
  return true;
}

export function candidatesForCell(board: Board, row: number, col: number): number[] {
  if (board[row][col] !== 0) return [];
  const candidates: number[] = [];
  for (let v = 1; v <= 9; v++) {
    if (isValidMove(board, row, col, v)) candidates.push(v);
  }
  return candidates;
}

export function computeGivenBoard(puzzle: Board): boolean[][] {
  return puzzle.map((row) => row.map((v) => v !== 0));
}
