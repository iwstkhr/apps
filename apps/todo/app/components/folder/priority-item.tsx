import { FaFlag } from 'react-icons/fa';
import { SidebarCount } from '~/components/folder/sidebar-parts';
import { rowButtonClass, sidebarRowClass } from '~/components/folder/sidebar-styles';
import { cn } from '~/lib/cn';
import { t } from '~/lib/i18n';
import { PRIORITY_LABELS, type Priority } from '~/types/todo';

const FLAG_CLASSES: Record<Priority, string> = {
  high: 'text-red-600 dark:text-red-400',
  medium: 'text-amber-600 dark:text-amber-400',
  low: 'text-sky-600 dark:text-sky-400',
};

interface PriorityItemProps {
  priority: Priority;
  count: number;
  isSelected: boolean;
  onSelect: () => void;
}

export function PriorityItem({ priority, count, isSelected, onSelect }: PriorityItemProps) {
  return (
    <li className={sidebarRowClass(isSelected)}>
      <span className="w-5 shrink-0" />
      <button
        type="button"
        className={cn(rowButtonClass, 'pr-1')}
        onClick={onSelect}
        aria-current={isSelected ? 'true' : undefined}
      >
        <FaFlag aria-hidden="true" className={cn('shrink-0', FLAG_CLASSES[priority])} />
        <span>{t(PRIORITY_LABELS[priority])}</span>
        <SidebarCount value={count} showZero />
      </button>
    </li>
  );
}
