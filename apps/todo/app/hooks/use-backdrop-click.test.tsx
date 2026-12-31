// @vitest-environment happy-dom

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useBackdropClick } from '~/hooks/use-backdrop-click';

function Backdrop({ onBackdropClick }: { onBackdropClick: (element: HTMLElement) => void }) {
  return (
    <div data-testid="backdrop" {...useBackdropClick(onBackdropClick)}>
      <p>content</p>
    </div>
  );
}

describe('useBackdropClick', () => {
  it('reports only clicks that start and end on the backdrop', () => {
    const onBackdropClick = vi.fn();
    render(<Backdrop onBackdropClick={onBackdropClick} />);
    const backdrop = screen.getByTestId('backdrop');
    const content = screen.getByText('content');

    fireEvent.pointerDown(content);
    fireEvent.click(content);
    // Pressed inside and released on the backdrop
    fireEvent.pointerDown(content);
    fireEvent.click(backdrop);
    expect(onBackdropClick).not.toHaveBeenCalled();

    fireEvent.pointerDown(backdrop);
    fireEvent.click(backdrop);
    expect(onBackdropClick).toHaveBeenCalledExactlyOnceWith(backdrop);
  });
});
