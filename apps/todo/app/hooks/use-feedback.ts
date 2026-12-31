import { useCallback, useState } from 'react';
import type { Confirmation } from '~/components/layout/confirm-dialog';
import type { Notice } from '~/components/layout/notice-bar';

/** The notification above the list and the confirmation dialog, which the actions of the page share. */
export function useFeedback() {
  const [notice, setNotice] = useState<Notice | null>(null);
  // Confirmation shown before irreversible actions
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const showInfo = useCallback(
    (text: string, undo?: () => void) => setNotice({ kind: 'info', text, undo }),
    [],
  );
  const showError = useCallback((text: string) => setNotice({ kind: 'error', text }), []);
  const clearNotice = useCallback(() => setNotice(null), []);
  const closeConfirmation = useCallback(() => setConfirmation(null), []);

  return {
    notice,
    showInfo,
    showError,
    clearNotice,
    confirmation,
    confirm: setConfirmation,
    closeConfirmation,
  };
}

export type Feedback = ReturnType<typeof useFeedback>;
