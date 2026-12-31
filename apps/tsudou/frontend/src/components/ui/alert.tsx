import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { t, useLanguage } from '../../lib/i18n';

const ALERT_VARIANTS = {
  error:
    'bg-red-50 text-red-800 ring-red-200 dark:bg-red-950/50 dark:text-red-200 dark:ring-red-900',
  info: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:ring-sky-900',
  success:
    'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:ring-emerald-900',
  warning:
    'bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:ring-amber-900',
} as const;

export function Alert({
  variant = 'info',
  title,
  className,
  children,
}: {
  variant?: keyof typeof ALERT_VARIANTS;
  title?: string;
  className?: string;
  children?: ReactNode;
}) {
  useLanguage();
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cx(
        'rounded-lg px-4 py-3 text-sm ring-1 ring-inset',
        ALERT_VARIANTS[variant],
        className,
      )}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children && (
        <div className={cx(title && 'mt-1')}>
          {typeof children === 'string' ? t(children) : children}
        </div>
      )}
    </div>
  );
}
