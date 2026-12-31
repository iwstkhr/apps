import { compareCustomOrder } from '~/lib/todo-order';
import {
  PRIORITIES,
  type Priority,
  STATUS_LABELS,
  STATUSES,
  type Todo,
  type TodoStatus,
} from '~/types/todo';

export type StatusFilter = 'all' | TodoStatus;
export const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  ...STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

export const SORT_KEYS = ['due', 'priority', 'status', 'created', 'custom'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export function isSortKey(value: unknown): value is SortKey {
  return typeof value === 'string' && (SORT_KEYS as readonly string[]).includes(value);
}

export interface TodoFilters {
  keyword: string;
  status: StatusFilter;
  /** null means no tag filter */
  tag: string | null;
  sort: SortKey;
}

export const DEFAULT_FILTERS: TodoFilters = {
  keyword: '',
  status: 'all',
  tag: null,
  sort: 'created',
};

function matchesKeyword(todo: Todo, keyword: string): boolean {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return true;
  return (
    todo.title.toLowerCase().includes(needle) ||
    todo.memo.toLowerCase().includes(needle) ||
    todo.tags.some((tag) => tag.toLowerCase().includes(needle))
  );
}

function matchesStatus(todo: Todo, status: StatusFilter): boolean {
  if (status === 'all') return true;
  return todo.status === status;
}

// Ascending in the status definition order (未着手 → 進行中 → 保留 → 完了)
const statusRank = (todo: Todo) => STATUSES.indexOf(todo.status);

const priorityRank = (todo: Todo) => PRIORITIES.indexOf(todo.priority);

// Items without a due date go last
const dueRank = (todo: Todo) => todo.dueDate ?? '9999-99-99';

function compareBy(sort: SortKey): (a: Todo, b: Todo) => number {
  const newerFirst = (a: Todo, b: Todo) => b.createdAt.localeCompare(a.createdAt);
  switch (sort) {
    case 'custom':
      return compareCustomOrder;
    case 'due':
      return (a, b) =>
        dueRank(a).localeCompare(dueRank(b)) ||
        priorityRank(a) - priorityRank(b) ||
        newerFirst(a, b);
    case 'priority':
      return (a, b) =>
        priorityRank(a) - priorityRank(b) ||
        dueRank(a).localeCompare(dueRank(b)) ||
        newerFirst(a, b);
    case 'status':
      return (a, b) =>
        statusRank(a) - statusRank(b) ||
        dueRank(a).localeCompare(dueRank(b)) ||
        priorityRank(a) - priorityRank(b) ||
        newerFirst(a, b);
    case 'created':
      return newerFirst;
  }
}

const isDone = (todo: Todo) => Number(todo.status === 'done');

/** Filter and sort. Except for custom order, incomplete items come first and completed ones last. */
export function applyFilters(todos: readonly Todo[], filters: TodoFilters): Todo[] {
  const compare = compareBy(filters.sort);
  return todos
    .filter(
      (todo) =>
        matchesStatus(todo, filters.status) &&
        matchesKeyword(todo, filters.keyword) &&
        (filters.tag === null || todo.tags.includes(filters.tag)),
    )
    .sort((a, b) => (filters.sort === 'custom' ? 0 : isDone(a) - isDone(b)) || compare(a, b));
}

/** Counts per status filter. */
export function countByStatus(todos: readonly Todo[]): Record<StatusFilter, number> {
  const counts: Record<StatusFilter, number> = {
    all: todos.length,
    todo: 0,
    in_progress: 0,
    on_hold: 0,
    done: 0,
  };
  for (const todo of todos) {
    counts[todo.status]++;
  }
  return counts;
}

/** Number of incomplete todos per priority. */
export function countOpenByPriority(todos: readonly Todo[]): Record<Priority, number> {
  const counts: Record<Priority, number> = { high: 0, medium: 0, low: 0 };
  for (const todo of todos) {
    if (todo.status !== 'done') counts[todo.priority]++;
  }
  return counts;
}

/** Return the tags on all todos, sorted by name. */
export function collectTags(todos: readonly Todo[]): string[] {
  return [...new Set(todos.flatMap((todo) => todo.tags))].sort((a, b) => a.localeCompare(b, 'ja'));
}
