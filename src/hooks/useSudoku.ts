import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import type { Board, Difficulty } from '../engine';
import { generatePuzzle, isSolved } from '../engine';
import { saveToStorage, loadFromStorage } from '../utils/storage';

const STORAGE_KEY = 'sudoku-state-v1';

type Notes = number[][]; // bitmask per cell (bits 0-8 -> digits 1-9)

interface PersistedState {
  puzzle: Board;
  solution: Board;
  board: Board;
  given: boolean[][];
  notes: Notes;
  notesMode: boolean;
  difficulty: Difficulty;
  elapsedSeconds: number;
  timerRunning: boolean;
  started: boolean;
}

interface GameState extends PersistedState {
  undoStack: { board: Board; notes: Notes }[];
  redoStack: { board: Board; notes: Notes }[];
  selected: { row: number; col: number } | null;
}

type Action =
  | { type: 'INIT'; payload: PersistedState }
  | { type: 'NEW_GAME'; payload: { difficulty: Difficulty; puzzle: Board; solution: Board; given: boolean[][] } }
  | { type: 'RESET' }
  | { type: 'SELECT'; payload: { row: number; col: number } | null }
  | { type: 'TOGGLE_NOTES' }
  | { type: 'INPUT'; payload: { row: number; col: number; value: number; asNote: boolean } }
  | { type: 'ERASE'; payload: { row: number; col: number; asNote: boolean } }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'HINT'; payload: { row: number; col: number } }
  | { type: 'TIMER_TICK' }
  | { type: 'TIMER_START' }
  | { type: 'TIMER_STOP' };

function cloneBoard(board: Board): Board {
  return board.map((r) => r.slice());
}

function cloneNotes(notes: Notes): Notes {
  return notes.map((r) => r.slice());
}

function emptyNotes(): Notes {
  return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => 0));
}

function toPersistable(state: GameState): PersistedState {
  const { puzzle, solution, board, notes, given, notesMode, difficulty, elapsedSeconds, timerRunning, started } = state;
  return { puzzle, solution, board, notes, given, notesMode, difficulty, elapsedSeconds, timerRunning, started };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'INIT': {
      return {
        ...action.payload,
        undoStack: [],
        redoStack: [],
        selected: null,
      };
    }
    case 'NEW_GAME': {
      const { difficulty, puzzle, solution, given } = action.payload;
      return {
        puzzle,
        solution,
        given,
        board: cloneBoard(puzzle),
        notes: emptyNotes(),
        notesMode: false,
        difficulty,
        elapsedSeconds: 0,
        timerRunning: false,
        started: false,
        undoStack: [],
        redoStack: [],
        selected: null,
      };
    }
    case 'RESET': {
      return {
        ...state,
        board: cloneBoard(state.puzzle),
        notes: emptyNotes(),
        undoStack: [],
        redoStack: [],
        elapsedSeconds: 0,
        timerRunning: false,
        started: false,
      };
    }
    case 'SELECT': {
      return {
        ...state,
        selected: action.payload,
      };
    }
    case 'TOGGLE_NOTES': {
      return { ...state, notesMode: !state.notesMode };
    }
    case 'INPUT': {
      const { row, col, value, asNote } = action.payload;
      if (state.given[row][col]) return state; // cannot modify given
      const newBoard = cloneBoard(state.board);
      const newNotes = cloneNotes(state.notes);

      // Save history
      const undoStack = state.undoStack.concat({ board: state.board, notes: state.notes });
      const redoStack: GameState['redoStack'] = [];

      if (asNote) {
        const bit = 1 << (value - 1);
        newNotes[row][col] = newNotes[row][col] ^ bit; // toggle
      } else {
        newBoard[row][col] = value;
        newNotes[row][col] = 0; // clear notes on entry
      }

      return {
        ...state,
        board: newBoard,
        notes: newNotes,
        undoStack,
        redoStack,
        // start the timer on first move
        started: true,
        timerRunning: true,
      };
    }
    case 'ERASE': {
      const { row, col, asNote } = action.payload;
      if (state.given[row][col]) return state;
      const newBoard = cloneBoard(state.board);
      const newNotes = cloneNotes(state.notes);

      const undoStack = state.undoStack.concat({ board: state.board, notes: state.notes });
      const redoStack: GameState['redoStack'] = [];

      if (asNote) {
        newNotes[row][col] = 0;
      } else {
        newBoard[row][col] = 0;
        newNotes[row][col] = 0;
      }

      return { ...state, board: newBoard, notes: newNotes, undoStack, redoStack };
    }
    case 'UNDO': {
      const last = state.undoStack[state.undoStack.length - 1];
      if (!last) return state;
      const newUndo = state.undoStack.slice(0, -1);
      const redoStack = state.redoStack.concat({ board: state.board, notes: state.notes });
      return { ...state, board: last.board, notes: last.notes, undoStack: newUndo, redoStack };
    }
    case 'REDO': {
      const last = state.redoStack[state.redoStack.length - 1];
      if (!last) return state;
      const newRedo = state.redoStack.slice(0, -1);
      const undoStack = state.undoStack.concat({ board: state.board, notes: state.notes });
      return { ...state, board: last.board, notes: last.notes, undoStack, redoStack: newRedo };
    }
    case 'HINT': {
      const { row, col } = action.payload;
      if (state.given[row][col]) return state;
      const value = state.solution[row][col];
      const newBoard = cloneBoard(state.board);
      const newNotes = cloneNotes(state.notes);
      const undoStack = state.undoStack.concat({ board: state.board, notes: state.notes });
      const redoStack: GameState['redoStack'] = [];
      newBoard[row][col] = value;
      newNotes[row][col] = 0;
      return {
        ...state,
        board: newBoard,
        notes: newNotes,
        undoStack,
        redoStack,
      };
    }
    case 'TIMER_TICK': {
      if (!state.timerRunning) return state;
      return { ...state, elapsedSeconds: state.elapsedSeconds + 1 };
    }
    case 'TIMER_START': {
      if (state.timerRunning) return state;
      return { ...state, timerRunning: true, started: true };
    }
    case 'TIMER_STOP': {
      if (!state.timerRunning) return state;
      return { ...state, timerRunning: false };
    }
    default:
      return state;
  }
}

function computeConflicts(board: Board): Set<string> {
  const conflicts = new Set<string>();
  // rows
  for (let r = 0; r < 9; r++) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (v === 0) continue;
      const arr = seen.get(v) || [];
      arr.push(c);
      seen.set(v, arr);
    }
    for (const [_, cols] of seen.entries()) {
      if (cols.length > 1) cols.forEach((c) => conflicts.add(`${r}-${c}`));
    }
  }
  // cols
  for (let c = 0; c < 9; c++) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < 9; r++) {
      const v = board[r][c];
      if (v === 0) continue;
      const arr = seen.get(v) || [];
      arr.push(r);
      seen.set(v, arr);
    }
    for (const [_, rows] of seen.entries()) {
      if (rows.length > 1) rows.forEach((r) => conflicts.add(`${r}-${c}`));
    }
  }
  // boxes
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const seen = new Map<number, [number, number][]>();
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const rr = br * 3 + r;
          const cc = bc * 3 + c;
          const v = board[rr][cc];
          if (v === 0) continue;
          const arr = seen.get(v) || [];
          arr.push([rr, cc]);
          seen.set(v, arr);
        }
      }
      for (const [_, coords] of seen.entries()) {
        if (coords.length > 1) coords.forEach(([r, c]) => conflicts.add(`${r}-${c}`));
      }
    }
  }
  return conflicts;
}

function notesToArray(notes: number): number[] {
  const arr: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if (notes & (1 << (d - 1))) arr.push(d);
  }
  return arr;
}

export function useSudoku() {
  const persisted = loadFromStorage<PersistedState>(STORAGE_KEY);

  const [state, dispatch] = useReducer(reducer, undefined as any, () => {
    if (persisted) {
      return {
        ...persisted,
        undoStack: [],
        redoStack: [],
        selected: null,
      } as GameState;
    }
    // If no persisted state, generate a new easy puzzle
    const { puzzle, solution, given } = generatePuzzle('easy');
    return {
      puzzle,
      solution,
      given,
      board: puzzle.map((r) => r.slice()),
      notes: emptyNotes(),
      notesMode: false,
      difficulty: 'easy' as Difficulty,
      elapsedSeconds: 0,
      timerRunning: false,
      started: false,
      undoStack: [],
      redoStack: [],
      selected: null,
    } as GameState;
  });

  // Timer effect
  const intervalRef = useRef<number | null>(null);
  useEffect(() => {
    if (state.timerRunning && intervalRef.current == null) {
      intervalRef.current = window.setInterval(() => dispatch({ type: 'TIMER_TICK' }), 1000);
    } else if (!state.timerRunning && intervalRef.current != null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current != null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [state.timerRunning]);

  // Persist state
  useEffect(() => {
    saveToStorage(STORAGE_KEY, toPersistable(state));
  }, [state]);

  const conflicts = useMemo(() => computeConflicts(state.board), [state.board]);
  const complete = useMemo(() => isSolved(state.board), [state.board]);

  useEffect(() => {
    if (complete) dispatch({ type: 'TIMER_STOP' });
  }, [complete]);

  const newGame = useCallback((difficulty: Difficulty) => {
    const { puzzle, solution, given } = generatePuzzle(difficulty);
    dispatch({ type: 'NEW_GAME', payload: { difficulty, puzzle, solution, given } });
  }, []);

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  const select = useCallback((row: number, col: number) => {
    dispatch({ type: 'SELECT', payload: { row, col } });
  }, []);

  const toggleNotes = useCallback(() => dispatch({ type: 'TOGGLE_NOTES' }), []);

  const input = useCallback(
    (value: number) => {
      if (!state.selected) return;
      const { row, col } = state.selected;
      if (state.given[row][col]) return;
      dispatch({ type: 'INPUT', payload: { row, col, value, asNote: state.notesMode } });
    },
    [state.selected, state.given, state.notesMode],
  );

  const erase = useCallback(() => {
    if (!state.selected) return;
    const { row, col } = state.selected;
    if (state.given[row][col]) return;
    dispatch({ type: 'ERASE', payload: { row, col, asNote: state.notesMode } });
  }, [state.selected, state.given, state.notesMode]);

  const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
  const redo = useCallback(() => dispatch({ type: 'REDO' }), []);

  const hint = useCallback(() => {
    if (!state.selected) return;
    const { row, col } = state.selected;
    if (state.board[row][col] !== 0 || state.given[row][col]) return;
    dispatch({ type: 'HINT', payload: { row, col } });
  }, [state.selected, state.board, state.given]);

  const keyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!state.selected) return;
      const { row, col } = state.selected;
      if (e.key >= '1' && e.key <= '9') {
        input(parseInt(e.key, 10));
        e.preventDefault();
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        erase();
        e.preventDefault();
        return;
      }
      let newRow = row;
      let newCol = col;
      if (e.key === 'ArrowUp') newRow = Math.max(0, row - 1);
      if (e.key === 'ArrowDown') newRow = Math.min(8, row + 1);
      if (e.key === 'ArrowLeft') newCol = Math.max(0, col - 1);
      if (e.key === 'ArrowRight') newCol = Math.min(8, col + 1);
      if (newRow !== row || newCol !== col) {
        select(newRow, newCol);
        e.preventDefault();
      }
    },
    [state.selected, input, erase, select],
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => keyDown(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [keyDown]);

  const notesAt = useCallback(
    (row: number, col: number): number[] => notesToArray(state.notes[row][col]),
    [state.notes],
  );

  return {
    state,
    // derived
    conflicts,
    complete,
    // actions
    newGame,
    reset,
    select,
    toggleNotes,
    input,
    erase,
    undo,
    redo,
    hint,
    notesAt,
  } as const;
}
