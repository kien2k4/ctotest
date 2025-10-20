import { describe, it, expect } from 'vitest';
import { Board } from './types';
import { solve, countSolutions } from './solver';
import { generatePuzzle } from './generator';
import { isSolved } from './board';

function parseBoard(rows: string[]): Board {
  return rows.map((row) => row.split('').map((c) => parseInt(c, 10)));
}

describe('Sudoku engine', () => {
  it('solves a known puzzle', () => {
    const puzzle = parseBoard([
      '530070000',
      '600195000',
      '098000060',
      '800060003',
      '400803001',
      '700020006',
      '060000280',
      '000419005',
      '000080079',
    ]);

    const solution = parseBoard([
      '534678912',
      '672195348',
      '198342567',
      '859761423',
      '426853791',
      '713924856',
      '961537284',
      '287419635',
      '345286179',
    ]);

    const solved = solve(puzzle);
    expect(solved).not.toBeNull();
    expect(solved).toEqual(solution);
    expect(isSolved(solved!)).toBe(true);
  });

  it('generator creates unique-solution puzzles for each difficulty', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      const { puzzle } = generatePuzzle(difficulty);
      const solved = solve(puzzle);
      expect(solved).not.toBeNull();
      const count = countSolutions(puzzle, 2);
      expect(count).toBe(1);
    }
  });
});
