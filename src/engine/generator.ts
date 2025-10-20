import { Board, BoolBoard, Difficulty, SIZE } from './types';
import { cloneBoard, createEmptyBoard, computeGivenBoard } from './board';
import { countSolutions, solve } from './solver';

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fillBoardRandomly(board: Board): boolean {
  // Use solver-style backtracking but choose numbers randomly to build a full valid board
  function findEmpty(): [number, number] | null {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c] === 0) return [r, c];
      }
    }
    return null;
  }

  function isValid(board: Board, row: number, col: number, val: number): boolean {
    for (let i = 0; i < SIZE; i++) {
      if (board[row][i] === val) return false;
      if (board[i][col] === val) return false;
    }
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[boxRow + r][boxCol + c] === val) return false;
      }
    }
    return true;
  }

  const next = findEmpty();
  if (!next) return true;
  const [row, col] = next;
  for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
    if (isValid(board, row, col, n)) {
      board[row][col] = n;
      if (fillBoardRandomly(board)) return true;
      board[row][col] = 0;
    }
  }
  return false;
}

export function generateSolvedBoard(): Board {
  const b = createEmptyBoard();
  const ok = fillBoardRandomly(b);
  if (!ok) throw new Error('Failed to generate solved board');
  return b;
}

function targetEmptiesForDifficulty(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'easy':
      return 40; // ~41 cells empty
    case 'medium':
      return 48; // ~48 cells empty
    case 'hard':
      return 54; // ~54 cells empty
    default:
      return 48;
  }
}

export function generatePuzzle(difficulty: Difficulty): { puzzle: Board; solution: Board; given: BoolBoard } {
  const solution = generateSolvedBoard();
  const puzzle = cloneBoard(solution);

  const indices = shuffle(Array.from({ length: 81 }, (_, i) => i));
  const targetEmpties = Math.min(60, Math.max(30, targetEmptiesForDifficulty(difficulty)));
  let removed = 0;

  for (const idx of indices) {
    if (removed >= targetEmpties) break;
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    const backup = puzzle[r][c];
    if (backup === 0) continue;

    puzzle[r][c] = 0;
    const solutions = countSolutions(puzzle, 2);
    if (solutions !== 1) {
      puzzle[r][c] = backup; // revert, uniqueness violated
    } else {
      removed++;
    }
  }

  // Ensure the resulting puzzle is solvable and unique (paranoia check)
  const solved = solve(puzzle);
  if (!solved) throw new Error('Generated puzzle is unsolvable');

  const given = computeGivenBoard(puzzle);
  return { puzzle, solution, given };
}
