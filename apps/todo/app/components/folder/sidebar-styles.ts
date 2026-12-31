import { cn } from '~/lib/cn';
import type { FolderDropPosition } from '~/lib/folder-tree';

// themes.css also selects these rows and their buttons, through li.group, .ring-2, and aria-current

const rowClass =
  'group flex min-w-0 items-center gap-1 rounded-md text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800';
const selectedRowClass =
  'bg-blue-50 text-blue-800 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-200 dark:hover:bg-blue-900';

const DROP_ROW_CLASSES: Record<FolderDropPosition, string> = {
  // Fill the drop target with a color whose brightness differs strongly so it is distinguishable from the selected row (light blue).
  // Use the same color in dark mode, and make the name and count white
  inside:
    'bg-blue-600 text-white ring-2 ring-blue-300 hover:bg-blue-600 dark:bg-blue-500 dark:ring-blue-200 dark:hover:bg-blue-500 [&_span]:text-white',
  // A line on the side where a dragged folder will go. A shadow instead of a border keeps the row height,
  // so the drop position under the pointer does not shift
  before: 'shadow-[inset_0_3px_0_0_var(--color-blue-500)]',
  after: 'shadow-[inset_0_-3px_0_0_var(--color-blue-500)]',
};

/** Class for a row of the folder pane. dropPosition is set while something is dragged over it. */
export function sidebarRowClass(
  isSelected: boolean,
  dropPosition: FolderDropPosition | null = null,
): string {
  return cn(
    rowClass,
    // A before or after line keeps the selected color. Dropping inside replaces it
    // (with both, whichever comes later in the CSS wins)
    isSelected && dropPosition !== 'inside' && selectedRowClass,
    dropPosition && DROP_ROW_CLASSES[dropPosition],
  );
}

/** The button that selects a row */
export const rowButtonClass = 'flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left';

/** Icon-only action buttons in the folder pane */
export const sidebarActionClass =
  'rounded p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100';
