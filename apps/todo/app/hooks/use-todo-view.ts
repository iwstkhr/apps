import { useMemo } from 'react';
import type { SidebarSelection, ViewStateControls } from '~/hooks/use-view-state';
import { toLocalDateString } from '~/lib/date';
import { countOpenByFolder, filterByFolder, isBuiltInSelection } from '~/lib/folder-tree';
import { t } from '~/lib/i18n';
import {
  applyFilters,
  collectTags,
  countByStatus,
  countOpenByPriority,
  type TodoFilters,
} from '~/lib/todo-filters';
import type { Folder } from '~/types/folder';
import { getDueStatus, type Todo } from '~/types/todo';

interface UseTodoViewOptions
  extends Pick<ViewStateControls, 'selectedPriority' | 'selectedFolder'> {
  /** Tasks not in the trash */
  todos: Todo[];
  folders: Folder[];
  filters: TodoFilters;
}

/** What the page shows for the selected view and filters: the tasks, the counts, and the folder being viewed. */
export function useTodoView({
  todos,
  folders,
  selectedPriority,
  selectedFolder,
  filters,
}: UseTodoViewOptions) {
  // When the selected folder is deleted (including from another tab), return to すべて
  const selection: SidebarSelection =
    selectedFolder === null ||
    isBuiltInSelection(selectedFolder) ||
    folders.some((folder) => folder.id === selectedFolder)
      ? selectedFolder
      : 'all';
  const isTrash = selectedPriority === null && selection === 'trash';
  // The folder being viewed. undefined in the other views (すべて, 未分類, ゴミ箱, 期限切れ, and priorities)
  const activeFolder =
    selectedPriority === null && selection !== null && !isBuiltInSelection(selection)
      ? folders.find((folder) => folder.id === selection)
      : undefined;

  const today = toLocalDateString(new Date());
  const tags = useMemo(() => collectTags(todos), [todos]);
  const openCounts = useMemo(() => countOpenByFolder(todos, folders), [todos, folders]);
  const overdueTodos = useMemo(
    () => todos.filter((todo) => getDueStatus(todo, today) === 'overdue'),
    [todos, today],
  );
  const priorityCounts = useMemo(() => countOpenByPriority(todos), [todos]);
  /** The tasks of the selected view, before the filters */
  const viewTodos = useMemo(() => {
    if (selectedPriority !== null)
      return todos.filter((todo) => todo.priority === selectedPriority);
    if (selection === null) return overdueTodos;
    return filterByFolder(todos, folders, selection);
  }, [todos, folders, selection, selectedPriority, overdueTodos]);
  const visibleTodos = useMemo(() => applyFilters(viewTodos, filters), [viewTodos, filters]);
  const statusCounts = useMemo(() => countByStatus(viewTodos), [viewTodos]);

  return {
    selection,
    isTrash,
    activeFolder,
    today,
    tags,
    openCounts,
    overdueCount: overdueTodos.length,
    priorityCounts,
    viewTodos,
    visibleTodos,
    statusCounts,
    emptyMessage: getEmptyMessage(filters, todos.length > 0),
  };
}

/** The message shown in place of an empty list */
function getEmptyMessage(filters: TodoFilters, hasTodos: boolean): string {
  const isFiltered =
    filters.keyword.trim() !== '' || filters.status !== 'all' || filters.tag !== null;
  if (isFiltered) return t('条件に合う TODO はありません。');
  if (hasTodos) return t('ここに TODO はありません。');
  return t('TODO はまだありません。上のフォームから追加してください。');
}
