import { useMemo, useState } from 'react';
import { useSudoku } from './hooks/useSudoku';
import Board from './components/Board';
import NumberPad from './components/NumberPad';
import Controls from './components/Controls';
import VictoryModal from './components/VictoryModal';
import type { Difficulty } from './engine';

function formatTime(total: number): string {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function App() {
  const {
    state,
    conflicts,
    complete,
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
  } = useSudoku();

  const [difficulty, setDifficulty] = useState<Difficulty>(state.difficulty);

  const onNewGame = () => newGame(difficulty);
  const onReset = () => reset();

  const onNumberClick = (n: number) => input(n);

  const timerText = useMemo(() => formatTime(state.elapsedSeconds), [state.elapsedSeconds]);

  return (
    <div className="container">
      <header className="card header" role="banner">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 20 }}>Sudoku</h1>
          <span className="timer" aria-live="polite">{timerText}</span>
        </div>
        <div className="headerControls">
          <label>
            Difficulty{' '}
            <select
              aria-label="Difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <button onClick={onNewGame}>New Game</button>
          <button onClick={onReset}>Reset</button>
        </div>
      </header>

      <main className="app">
        <section className="card" aria-label="Sudoku board">
          <Board
            board={state.board}
            given={state.given}
            selected={state.selected}
            onSelect={select}
            conflicts={conflicts}
            notesAt={notesAt}
          />
          <div style={{ marginTop: 12 }}>
            <NumberPad onNumberClick={onNumberClick} onErase={erase} />
          </div>
        </section>

        <aside className="card" aria-label="Controls">
          <Controls
            notesMode={state.notesMode}
            onToggleNotes={toggleNotes}
            onUndo={undo}
            onRedo={redo}
            onErase={erase}
            onHint={hint}
          />
          <div style={{ marginTop: 12, color: '#94a3b8' }}>
            <p style={{ marginTop: 0 }}>Keyboard shortcuts:</p>
            <ul>
              <li>Arrows: move</li>
              <li>1-9: enter digit</li>
              <li>Backspace/Delete/0: erase</li>
            </ul>
          </div>
        </aside>
      </main>

      {complete && <VictoryModal elapsed={timerText} onNewGame={onNewGame} />}
    </div>
  );
}
