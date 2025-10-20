import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

function getEditableCells() {
  const cells = screen.getAllByRole('gridcell');
  return cells.filter((el) => el.getAttribute('aria-label')?.includes('editable'));
}

describe('Board interactions', async () => {
  it('allows entering digits, toggling notes, and undo/redo', async () => {
    const user = userEvent.setup();
    render(<App />);

    const editable = getEditableCells();
    expect(editable.length).toBeGreaterThan(0);

    // pick an editable cell and enter a digit
    const cell = editable[0];
    await user.click(cell);
    await user.keyboard('1');
    expect(cell).toHaveTextContent('1');

    // toggle notes mode
    const notesBtn = screen.getByRole('button', { name: /notes/i });
    await user.click(notesBtn);
    expect(notesBtn).toHaveAttribute('aria-pressed', 'true');

    // select an empty editable cell
    const emptyEditable = getEditableCells().find((c) => c.textContent === '');
    if (!emptyEditable) return; // if none, skip rest
    await user.click(emptyEditable);

    await user.keyboard('2');
    expect(emptyEditable).toHaveTextContent('2');

    // undo should remove the note
    const undoBtn = screen.getByRole('button', { name: /undo/i });
    await user.click(undoBtn);
    expect(emptyEditable).not.toHaveTextContent('2');

    // redo should bring it back
    const redoBtn = screen.getByRole('button', { name: /redo/i });
    await user.click(redoBtn);
    expect(emptyEditable).toHaveTextContent('2');
  });
});
