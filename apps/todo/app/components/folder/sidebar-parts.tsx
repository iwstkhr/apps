import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { sidebarActionClass } from '~/components/folder/sidebar-styles';
import { cn } from '~/lib/cn';

/** The number at the right end of a row. 0 is hidden unless showZero is given */
export function SidebarCount({
  value,
  showZero = false,
}: {
  value: number | undefined;
  showZero?: boolean;
}) {
  if (!value && !showZero) return null;
  return (
    <span className="ml-auto shrink-0 pl-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
      {value}
    </span>
  );
}

/** The action buttons of a row. On wide screens, shown only on hover or focus */
export function SidebarActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex shrink-0 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
      {children}
    </div>
  );
}

interface SidebarActionProps {
  Icon: IconType;
  iconClassName?: string;
  /** The accessible name */
  label: string;
  /** The tooltip */
  title: string;
  danger?: boolean;
  onClick: () => void;
}

export function SidebarAction({
  Icon,
  iconClassName = 'h-3 w-3',
  label,
  title,
  danger = false,
  onClick,
}: SidebarActionProps) {
  return (
    <button
      type="button"
      className={cn(sidebarActionClass, danger && 'hover:text-red-600 dark:hover:text-red-400')}
      onClick={onClick}
      aria-label={label}
      title={title}
    >
      <Icon className={iconClassName} aria-hidden="true" />
    </button>
  );
}
