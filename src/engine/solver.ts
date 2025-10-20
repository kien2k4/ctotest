import { Board, SIZE } from './types';
import { candidatesForCell, cloneBoard, isValidMove } from './board';

function findBestCell(board: Board): { row: number; col: number; candidates: number[] } | null {
  let best: { row: number; col: number; candidates: number[] } | null = null;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) {
        const cand = candidatesForCell(board, r, c);
        if (cand.length === 0) return null;
        if (!best || cand.length < best.candidates.length) {
          best = { row: r, col: c, candidates: cand };
          if (cand.length === 1) return best; // early
        }
      }
    }
  }
  return best;
}

export function solve(board: Board): Board | null {
  const working = cloneBoard(board);

  function backtrack(): boolean {
    const next = findBestCell(working);
    if (!next) {
      // if no empty cells found, puzzle solved
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (working[r][c] === 0) return false; // unsolved
        }
      }
      return true;
    }

    const { row, col, candidates } = next;
    // Small heuristic: randomize candidates to find different solutions when used for generation
    const shuffled = candidates.slice().sort(() => Math.random() - 0.5);
    for (const v of shuffled) {
      if (isValidMove(working, row, col, v)) {
        working[row][col] = v;
        if (backtrack()) return true;
        working[row][col] = 0;
      }
    }
    return false;
  }

  if (backtrack()) return working;
  return null;
}

export function countSolutions(board: Board, limit = 2): number {
  const working = cloneBoard(board);
  let count = 0;

  function backtrack(): void {
    if (count >= limit) return;
    let row = -1;
    let col = -1;
    let bestCandidates: number[] | null = null;

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (working[r][c] === 0) {
          const cand = candidatesForCell(working, r, c);
          if (cand.length === 0) return; // dead end
          if (!bestCandidates || cand.length < bestCandidates.length) {
            bestCandidates = cand;
            row = r;
            col = c;
            if (cand.length === 1) break;
          }
        }
      }
      if (bestCandidates && bestCandidates.length === 1) break;
    }

    if (!bestCandidates) {
      count++;
      return;
    }

    for (const v of bestCandidates) {
      if (isValidMove(working, row, col, v)) {
        working[row][col] = v;
        backtrack();
        if (count >= limit) return;
        working[row][col] = 0;
      }
    }
  }

  backtrack();
  return count;
}
