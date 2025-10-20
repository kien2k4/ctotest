interface Props {
  elapsed: string;
  onNewGame: () => void;
}

export default function VictoryModal({ elapsed, onNewGame }: Props) {
  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-label="Victory">
      <div className="modal">
        <h2>Congratulations!</h2>
        <p>You solved the puzzle in {elapsed}.</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onNewGame}>New Game</button>
        </div>
      </div>
    </div>
  );
}
