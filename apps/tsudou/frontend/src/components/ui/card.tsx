import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cx(
        'rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ring-inset',
        'dark:bg-slate-900 dark:ring-slate-800',
        className,
      )}
    >
      {children}
    </section>
  );
}

/**
 * A notice shown in place of the page, such as 「見つかりません」 or 「管理用 URL が必要です」.
 * Pass supplementary text and links as children.
 */
export function MessageCard({
  title,
  align = 'center',
  className,
  children,
}: {
  title: string;
  align?: 'center' | 'start';
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Card className={cx(align === 'center' && 'text-center', className)}>
      <h1 className="text-lg font-bold">{title}</h1>
      {children}
    </Card>
  );
}
