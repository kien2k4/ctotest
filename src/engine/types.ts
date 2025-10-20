export type CellValue = number; // 0 for empty, 1-9 for values
export type Board = CellValue[][]; // 9x9
export type BoolBoard = boolean[][]; // 9x9
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Puzzle {
  puzzle: Board;
  solution: Board;
  given: BoolBoard; // true if the cell is a given (clue)
  difficulty: Difficulty;
}

export const SIZE = 9;
export const BOX_SIZE = 3;
