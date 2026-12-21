import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Dialog } from './Dialog';

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        open
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} variant="panel" label="Preferences">
        <button type="button">inside</button>
      </Dialog>
    </>
  );
}

describe('Dialog', () => {
  it('closes on Escape (cancel) and returns focus to the opener', async () => {
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'open' });
    await userEvent.click(opener);

    const dialog = screen.getByRole('dialog', { name: 'Preferences', hidden: true });
    expect(dialog).toHaveAttribute('open');
    screen.getByRole('button', { name: 'inside', hidden: true }).focus();

    fireEvent(dialog, new Event('cancel', { cancelable: true }));

    expect(dialog).not.toHaveAttribute('open');
    expect(opener).toHaveFocus();
  });

  it('returns focus to a pointer-activated opener that never received focus (Safari)', async () => {
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'open' });
    // Safari: pointer activation focuses the nearest focusable container, not the button.
    const container = opener.parentElement ?? document.body;
    container.tabIndex = -1;
    fireEvent.pointerDown(opener);
    container.focus();
    fireEvent.click(opener);
    expect(opener).not.toHaveFocus();

    const dialog = screen.getByRole('dialog', { hidden: true });
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(opener).toHaveFocus();
  });

  it('closes when the backdrop (the dialog element itself) is clicked', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'open' }));
    const dialog = screen.getByRole('dialog', { hidden: true });
    fireEvent.click(dialog);
    expect(dialog).not.toHaveAttribute('open');
  });
});
