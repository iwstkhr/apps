import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { SidebarCount } from '~/components/folder/sidebar-parts';
import { rowButtonClass, sidebarRowClass } from '~/components/folder/sidebar-styles';
import type { RowDropProps } from '~/hooks/use-folder-drop';
import { cn } from '~/lib/cn';

interface FixedItemProps extends Partial<RowDropProps> {
  label: string;
  Icon: IconType;
  iconClassName?: string;
  count: number | undefined;
  isSelected: boolean;
  onSelect: () => void;
  /** In the folder list, leaves room for the expand button so folder icons line up vertically */
  indented?: boolean;
  /** Action buttons after the row's button */
  children?: ReactNode;
}

/** A row for a fixed view, such as すべて or ゴミ箱. It accepts drops only when the drop props are given. */
export function FixedItem({
  label,
  Icon,
  iconClassName = 'text-slate-500 dark:text-slate-400',
  count,
  isSelected,
  onSelect,
  indented = true,
  dropPosition,
  dropHandlers,
  children,
}: FixedItemProps) {
  return (
    <li className={sidebarRowClass(isSelected, dropPosition)} {...dropHandlers}>
      {indented && <span className="w-5 shrink-0" />}
      <button
        type="button"
        className={cn(rowButtonClass, indented ? 'pr-1' : 'px-2')}
        onClick={onSelect}
        aria-current={isSelected ? 'true' : undefined}
      >
        <Icon className={cn('shrink-0', iconClassName)} aria-hidden="true" />
        <span className="truncate">{label}</span>
        <SidebarCount value={count} />
      </button>
      {children}
    </li>
  );
}
