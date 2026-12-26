import { type ReactNode, type RefObject, useId } from 'react';
import { useModalDialog } from '../lib/use-modal-dialog';

/**
 * A small modal for confirmations and notices, mounted only while shown.
 * Esc and backdrop clicks both go through onClose (useModalDialog).
 */
export function ModalDialog({
  title,
  onClose,
  initialFocus,
  children,
}: {
  title: string;
  onClose: () => void;
  /** The element to focus when opened. When omitted, the browser decides (the first interactive element) */
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const dialogProps = useModalDialog({ onClose, initialFocus });
  const titleId = useId();

  return (
    <dialog
      {...dialogProps}
      aria-labelledby={titleId}
      className="m-auto w-[min(24rem,calc(100%-2rem))] rounded-xl bg-white p-0 text-slate-900 shadow-xl ring-1 ring-slate-200 backdrop:bg-slate-900/60 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-600 dark:backdrop:bg-black/70"
    >
      <div className="p-5">
        <h2 id={titleId} className="text-base font-semibold">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
