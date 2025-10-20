interface Props {
  onNumberClick: (n: number) => void;
  onErase: () => void;
}

export default function NumberPad({ onNumberClick, onErase }: Props) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }} aria-label="Number pad">
      {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
        <button key={n} onClick={() => onNumberClick(n)} aria-label={`Enter ${n}`}>
          {n}
        </button>
      ))}
      <button onClick={onErase} aria-label="Erase">Erase</button>
    </div>
  );
}
