import type { IconType } from 'react-icons';
import { FaCalendarAlt, FaClock, FaExclamationCircle } from 'react-icons/fa';
import { cn } from '~/lib/cn';
import { t } from '~/lib/i18n';
import { type DueStatus, getDueStatus, type Todo } from '~/types/todo';

interface DueView {
  Icon: IconType;
  /** The tooltip */
  label: string;
  className: string;
}

const SET_VIEW: DueView = {
  Icon: FaCalendarAlt,
  label: '期限',
  className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

// Overdue and due today differ by icon as well as color, so they do not rely on color alone
const DUE_VIEWS: Record<DueStatus | 'unset', DueView> = {
  overdue: {
    Icon: FaExclamationCircle,
    label: '期限切れ',
    className: 'bg-red-600 font-semibold text-white',
  },
  today: {
    Icon: FaClock,
    label: '今日が期限',
    className: 'bg-orange-500 font-semibold text-white',
  },
  upcoming: SET_VIEW,
  // A completed todo that has a due date
  none: SET_VIEW,
  unset: {
    Icon: FaCalendarAlt,
    label: '期限を設定',
    className:
      'border border-dashed border-slate-300 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
  },
};

interface DueDateChipProps {
  todo: Todo;
  today: string;
  /** A null dueDate removes the due date */
  onChange: (id: string, dueDate: string | null) => void;
}

/**
 * A date input laid invisibly over the chip, so tapping it opens the browser's date picker.
 * Clearing the date in the picker removes the due date. Without a due date it shows 期限なし
 * in a dashed outline, so it reads as an empty slot that can be filled
 */
export function DueDateChip({ todo, today, onChange }: DueDateChipProps) {
  const dueStatus = getDueStatus(todo, today);
  const { Icon, label, className } = DUE_VIEWS[todo.dueDate ? dueStatus : 'unset'];

  return (
    <span
      className={cn(
        'relative inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 focus-within:ring-2 focus-within:ring-blue-500/40',
        className,
      )}
      title={t(label)}
    >
      <Icon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      {todo.dueDate ? (
        <span>
          <span className="sr-only">{t('期限: ')}</span>
          {todo.dueDate.replaceAll('-', '/')}
          {/* Only for screen readers; on screen the color and icon show it, keeping the row short */}
          {dueStatus === 'overdue' && <span className="sr-only">{t(' (期限切れ)')}</span>}
          {dueStatus === 'today' && <span className="sr-only">{t(' (今日)')}</span>}
        </span>
      ) : (
        <span>{t('期限なし')}</span>
      )}
      <input
        type="date"
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        value={todo.dueDate ?? ''}
        onChange={(event) => onChange(todo.id, event.target.value || null)}
        onClick={(event) => {
          // Some browsers open the picker only from the small icon, so open it from anywhere on the chip
          try {
            event.currentTarget.showPicker();
          } catch {
            // Not supported or already open; the input still works by keyboard
          }
        }}
        aria-label={t('「{0}」の期限', [todo.title])}
      />
    </span>
  );
}
