import styles from './Board.module.css';
import type { Board } from '../engine';

interface Props {
  board: Board;
  given: boolean[][];
  selected: { row: number; col: number } | null;
  onSelect: (row: number, col: number) => void;
  conflicts: Set<string>;
  notesAt: (row: number, col: number) => number[];
}

export default function Board({ board, given, selected, onSelect, conflicts, notesAt }: Props) {
  const selectedVal = selected ? board[selected.row][selected.col] : 0;

  return (
    <div className={styles.board} role="grid" aria-label="Sudoku grid">
      <div className={styles.grid}>
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isSelected = selected && selected.row === r && selected.col === c;
            const inSameRow = selected && selected.row === r;
            const inSameCol = selected && selected.col === c;
            const inSameBox =
              selected && Math.floor(selected.row / 3) === Math.floor(r / 3) && Math.floor(selected.col / 3) === Math.floor(c / 3);
            const isConflict = conflicts.has(`${r}-${c}`);
            const isGiven = given[r][c];
            const sameValue = selectedVal !== 0 && cell === selectedVal && !isSelected;
            const classNames = [
              styles.cell,
              isGiven ? styles.given : '',
              isSelected ? styles.selected : '',
              (inSameRow || inSameCol || inSameBox) && !isSelected ? styles.highlight : '',
              isConflict ? styles.conflict : '',
              sameValue ? styles.sameValue : '',
              r % 3 === 0 ? styles.thickTop : '',
              c % 3 === 0 ? styles.thickLeft : '',
              c % 3 === 2 ? styles.thickRight : '',
              r % 3 === 2 ? styles.thickBottom : '',
            ]
              .filter(Boolean)
              .join(' ');

            const ariaLabel = `Row ${r + 1} Column ${c + 1}, ${isGiven ? 'given' : 'editable'}${cell ? `, value ${cell}` : ''}`;

            return (
              <div
                key={`${r}-${c}`}
                role="gridcell"
                aria-label={ariaLabel}
                className={classNames}
                onClick={() => onSelect(r, c)}
                tabIndex={0}
              >
                {cell !== 0 ? (
                  <span>{cell}</span>
                ) : (
                  <NotesGrid notes={notesAt(r, c)} />
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}

function NotesGrid({ notes }: { notes: number[] }) {
  return (
    <div className={styles.notes} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
        <div key={n} className={styles.note}>
          {notes.includes(n) ? n : ''}
        </div>
      ))}
    </div>
  );
}
