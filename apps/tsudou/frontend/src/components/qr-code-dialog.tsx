import { useCallback, useEffect, useId, useState } from 'react';
import { cx } from '../lib/cx';
import { t, useLanguage } from '../lib/i18n';
import { useModalDialog } from '../lib/use-modal-dialog';
import { DialogCloseButton } from './dialog-close-button';
import { QrCode } from './qr-code';

/** How long the QR code stays visible */
export const QR_VISIBLE_MS = 10_000;

/** Duration of the fade when showing and closing. Keep in sync with duration-200 in className */
export const QR_FADE_MS = 200;

/**
 * Show the URL's QR code in a modal, mounted only while shown.
 * It closes automatically after QR_VISIBLE_MS so people nearby cannot scan URLs such as the manage URL.
 * It fades in with @starting-style (starting:) when shown, and calls onClose after the fade-out when closing.
 */
export function QrCodeDialog({
  label,
  url,
  onClose,
}: {
  label: string;
  url: string;
  onClose: () => void;
}) {
  useLanguage();
  const titleId = useId();
  const title = t('{0} の QR コード', [label]);
  const [closing, setClosing] = useState(false);

  const close = useCallback(() => setClosing(true), []);
  const dialogProps = useModalDialog({ onClose: close });

  useEffect(() => {
    if (!closing) return;
    // With reduced motion there is no fade, so do not wait
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(onClose, reduced ? 0 : QR_FADE_MS);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);

  useEffect(() => {
    const timer = window.setTimeout(close, QR_VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [close]);

  return (
    <dialog
      {...dialogProps}
      aria-labelledby={titleId}
      data-closing={closing || undefined}
      className={cx(
        'm-auto w-[min(20rem,calc(100%-2rem))] rounded-xl bg-white p-0 text-slate-900 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-600',
        'backdrop:bg-slate-900/60 dark:backdrop:bg-black/70',
        // Fade: transparent right after opening (starting:) and while closing (data-closing)
        'transition-opacity duration-200 backdrop:transition-opacity backdrop:duration-200 motion-reduce:transition-none motion-reduce:backdrop:transition-none',
        'starting:opacity-0 starting:backdrop:opacity-0 data-closing:opacity-0 data-closing:backdrop:opacity-0',
      )}
    >
      <div className="p-5">
        <h2 id={titleId} className="text-base font-semibold">
          {title}
        </h2>
        <div className="mt-4 flex justify-center">
          <QrCode value={url} label={title} />
        </div>
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
          {t('周りの人に読み取られないよう、{0} 秒後に自動で閉じます。', [QR_VISIBLE_MS / 1000])}
        </p>
        <DialogCloseButton onClick={close} />
      </div>
    </dialog>
  );
}
