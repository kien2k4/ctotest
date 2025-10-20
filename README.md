# Sudoku (React + TypeScript + Vite)

A playable Sudoku game built with React, TypeScript, and Vite. Includes a simple game engine (generator + solver), a clean UI with accessibility considerations, state persistence, and tests.

## Features
- Sudoku engine: backtracking solver with MRV heuristic; puzzle generator ensuring unique solutions for easy/medium/hard.
- UI: keyboard support, number pad, notes (pencil marks), undo/redo, erase, hint, victory modal.
- Accessibility: grid roles and labels, focus states, keyboard navigation.
- Persistence: game state (board, notes, timer, difficulty) stored in localStorage.
- Responsive: works on mobile and desktop.

## Getting started

Install dependencies and run the dev server:

```
npm install
npm run dev
```

Build for production:

```
npm run build
npm run preview
```

Run tests:

```
npm test
```

Lint and format:

```
npm run lint
npm run format
```

## Project structure
```
src/
  components/      UI components (Board, NumberPad, Controls, VictoryModal)
  engine/          Sudoku engine (types, board helpers, solver, generator)
  hooks/           useSudoku hook for state management
  styles/          global CSS
```

## Notes
- The generator removes clues while ensuring uniqueness using the solver to count solutions. Difficulty controls how many clues are removed.
- The timer starts on the first move and stops automatically when the board is solved.
- Notes are stored per cell using a compact bitmask representation.
