import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useModalDialog } from './use-modal-dialog';

function Dialog({ onClose }: { onClose: () => void }) {
  const initialFocus = useRef<HTMLButtonElement>(null);
  return (
    <dialog {...useModalDialog({ onClose, initialFocus })}>
      <p>content</p>
      <button type="button">first</button>
      <button type="button" ref={initialFocus}>
        second
      </button>
    </dialog>
  );
}

function setup() {
  const onClose = vi.fn();
  const page = (open: boolean) => (
    <>
      <button type="button">opener</button>
      {open && <Dialog onClose={onClose} />}
    </>
  );
  const view = render(page(false));
  screen.getByRole('button', { name: 'opener' }).focus();
  view.rerender(page(true));
  return { onClose, unmountDialog: () => view.rerender(page(false)) };
}

describe('useModalDialog', () => {
  it('開くと指定した要素にフォーカスし、外すと開く前の要素に戻す', () => {
    const { unmountDialog } = setup();
    expect(screen.getByRole('dialog')).toHaveAttribute('open');
    expect(screen.getByRole('button', { name: 'second' })).toHaveFocus();

    unmountDialog();
    expect(screen.getByRole('button', { name: 'opener' })).toHaveFocus();
  });

  it('Esc ではブラウザに閉じさせず、onClose を呼ぶ', () => {
    const { onClose } = setup();
    const dialog = screen.getByRole('dialog');
    const cancel = createEvent('cancel', dialog, { cancelable: true });
    fireEvent(dialog, cancel);

    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('背景のクリックだけで onClose を呼ぶ', () => {
    const { onClose } = setup();
    fireEvent.click(screen.getByText('content'));
    expect(onClose).not.toHaveBeenCalled();

    // A backdrop click arrives as a click on the dialog element itself
    fireEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
