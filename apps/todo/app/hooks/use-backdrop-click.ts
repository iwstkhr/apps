import { type MouseEvent, type PointerEvent, useRef } from 'react';

/**
 * Handlers for a dialog's backdrop, to spread onto the element that fills it. The content must be in a child element,
 * so that only clicks on the backdrop target the element itself.
 * It does nothing when pressed inside and released on the backdrop (e.g. while selecting text).
 * This is a mouse shortcut, so the dialog must also close with Escape.
 */
export function useBackdropClick<T extends HTMLElement>(onBackdropClick: (element: T) => void) {
  const pressedBackdrop = useRef(false);

  return {
    onPointerDown: (event: PointerEvent<T>) => {
      pressedBackdrop.current = event.target === event.currentTarget;
    },
    onClick: (event: MouseEvent<T>) => {
      if (pressedBackdrop.current && event.target === event.currentTarget) {
        onBackdropClick(event.currentTarget);
      }
      pressedBackdrop.current = false;
    },
  };
}
