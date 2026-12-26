import { type MouseEvent, type RefObject, type SyntheticEvent, useEffect, useRef } from 'react';

/**
 * Props for a <dialog> that is mounted only while shown. Spread them onto the element.
 * showModal() leaves focus trapping and disabling the background to the browser.
 *
 * Esc and backdrop clicks both go through onClose, so closing always means the caller unmounts it.
 * Put the padding on an inner element, so the dialog itself is clicked only when the backdrop is clicked.
 */
export function useModalDialog({
  onClose,
  initialFocus,
}: {
  onClose: () => void;
  /** The element to focus when opened. When omitted, the browser decides (the first interactive element) */
  initialFocus?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    // It unmounts as soon as it closes, so <dialog>'s native focus restoration cannot be used
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    initialFocus?.current?.focus();
    return () => {
      dialog?.close();
      opener?.focus();
    };
  }, [initialFocus]);

  return {
    ref,
    // Fired by Esc. Do not let the browser close the dialog by itself
    onCancel: (event: SyntheticEvent<HTMLDialogElement>) => {
      event.preventDefault();
      onClose();
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      if (event.target === event.currentTarget) onClose();
    },
  };
}
