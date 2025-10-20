interface Props {
  notesMode: boolean;
  onToggleNotes: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onErase: () => void;
  onHint: () => void;
}

export default function Controls({ notesMode, onToggleNotes, onUndo, onRedo, onErase, onHint }: Props) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
      <button onClick={onToggleNotes} aria-pressed={notesMode} aria-label="Toggle notes">
        Notes: {notesMode ? 'On' : 'Off'}
      </button>
      <button onClick={onHint} aria-label="Hint">Hint</button>
      <button onClick={onUndo} aria-label="Undo">Undo</button>
      <button onClick={onRedo} aria-label="Redo">Redo</button>
      <button onClick={onErase} aria-label="Erase">Erase</button>
    </div>
  );
}
