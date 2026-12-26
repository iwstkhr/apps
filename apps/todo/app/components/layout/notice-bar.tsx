import { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import { cn } from '~/lib/cn';
import { t } from '~/lib/i18n';

export interface Notice {
  kind: 'info' | 'error';
  text: string;
  /** If given, the notification shows 「元に戻す」 (e.g. right after moving to the trash) */
  undo?: () => void;
}

// Shown on hover over 「元に戻す」 so the shortcut can be found
const UNDO_SHORTCUT =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘Z' : 'Ctrl+Z';

interface NoticeBarProps {
  notice: Notice;
  /** When omitted, the notification cannot be closed (e.g. a save error) */
  onClose?: () => void;
}

export function NoticeBar({ notice: { kind, text, undo }, onClose }: NoticeBarProps) {
  // Ctrl+Z (⌘Z on Mac) presses 「元に戻す」. Text fields keep their own undo, and an open dialog comes first
  useEffect(() => {
    if (!undo) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey)) return;
      if (event.shiftKey || event.altKey || event.isComposing || event.defaultPrevented) return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
        )
      ) {
        return;
      }
      if (document.querySelector('[aria-modal="true"]')) return;
      event.preventDefault();
      undo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo]);

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      // Stick right below the header so 「元に戻す」 is visible even after deleting far down the list
      className={cn(
        'sticky top-[calc(3.5rem+1px+0.5rem)] z-10 flex items-start gap-2 rounded-md px-3 py-2 text-sm shadow-sm',
        kind === 'error'
          ? 'bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300'
          : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      )}
    >
      <span className="min-w-0 flex-1 break-words">{text}</span>
      {undo && (
        <button
          type="button"
          className="shrink-0 rounded px-2 py-0.5 font-semibold underline underline-offset-2 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:bg-white/10"
          onClick={undo}
          aria-keyshortcuts="Control+Z Meta+Z"
          title={UNDO_SHORTCUT}
        >
          {t('元に戻す')}
        </button>
      )}
      {onClose && (
        <button
          type="button"
          aria-label={t('通知を閉じる')}
          className="shrink-0 rounded p-1 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:bg-white/10"
          onClick={onClose}
        >
          <FaTimes aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
