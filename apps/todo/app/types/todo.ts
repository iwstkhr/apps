import { isDateString, isIsoDateTime, toLocalDateString } from '~/lib/date';
import {
  createRepeat,
  nextDueDate,
  type Repeat,
  type RepeatFrequency,
  toRepeat,
} from '~/types/repeat';

export const PRIORITIES = ['high', 'medium', 'low'] as const;

export type Priority = (typeof PRIORITIES)[number];

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

export const STATUSES = ['todo', 'in_progress', 'on_hold', 'done'] as const;

export type TodoStatus = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<TodoStatus, string> = {
  todo: '未着手',
  in_progress: '進行中',
  on_hold: '保留',
  done: '完了',
};

export interface Todo {
  id: string;
  title: string;
  memo: string;
  status: TodoStatus;
  priority: Priority;
  /** 'YYYY-MM-DD' (local date) */
  dueDate: string | null;
  tags: string[];
  /** The folder it is in. null means 未分類 */
  folderId: string | null;
  /** Custom display order. null if unset */
  customOrder: number | null;
  /** ISO 8601 */
  createdAt: string;
  updatedAt: string;
  /** When status became 'done'. null after returning to another status */
  completedAt: string | null;
  /** When it was moved to the trash (ISO 8601). null if not in the trash */
  deletedAt: string | null;
  /** Repeat. Completing it creates the next occurrence. null if it does not repeat */
  repeat: Repeat | null;
}

export const TITLE_MAX_LENGTH = 200;

/** Tasks that have been in the trash for this many days are deleted forever when the app opens */
export const TRASH_RETENTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Fields entered in the add and edit forms. */
export interface TodoInput {
  title: string;
  memo: string;
  priority: Priority;
  dueDate: string | null;
  tags: string[];
  folderId: string | null;
  /** When omitted, editing keeps the current repeat as is */
  repeat?: RepeatFrequency | null;
}

export function isPriority(value: unknown): value is Priority {
  return typeof value === 'string' && (PRIORITIES as readonly string[]).includes(value);
}

export function isStatus(value: unknown): value is TodoStatus {
  return typeof value === 'string' && (STATUSES as readonly string[]).includes(value);
}

/** Trim spaces around tags and remove empty and duplicate ones. */
export function normalizeTags(tags: readonly string[]): string[] {
  const result: string[] = [];
  for (const tag of tags) {
    const trimmed = tag.trim();
    if (trimmed && !result.includes(trimmed)) result.push(trimmed);
  }
  return result;
}

/** Turn a comma-separated string (including full-width commas) into an array of tags. */
export function parseTagText(text: string): string[] {
  return normalizeTags(text.split(/[,、，]/));
}

/**
 * Decide the due date and repeat. A repeating task without a due date starts today.
 * anchorDay is the due date's day (it changes along with the due date).
 */
function scheduleOf(
  dueDate: string | null,
  frequency: RepeatFrequency | null,
  now: Date,
): Pick<Todo, 'dueDate' | 'repeat'> {
  if (frequency === null) return { dueDate, repeat: null };
  const due = dueDate ?? toLocalDateString(now);
  return { dueDate: due, repeat: createRepeat(frequency, due) };
}

export function createTodo(input: TodoInput, now: Date = new Date()): Todo {
  const timestamp = now.toISOString();
  return {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    memo: input.memo,
    status: 'todo',
    priority: input.priority,
    ...scheduleOf(input.dueDate, input.repeat ?? null, now),
    tags: normalizeTags(input.tags),
    folderId: input.folderId,
    customOrder: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: null,
    deletedAt: null,
  };
}

export function updateTodo(todo: Todo, input: TodoInput, now: Date = new Date()): Todo {
  const frequency = input.repeat === undefined ? (todo.repeat?.frequency ?? null) : input.repeat;
  return {
    ...todo,
    title: input.title.trim(),
    memo: input.memo,
    priority: input.priority,
    ...scheduleOf(input.dueDate, frequency, now),
    tags: normalizeTags(input.tags),
    folderId: input.folderId,
    updatedAt: now.toISOString(),
  };
}

export function setTodoStatus(todo: Todo, status: TodoStatus, now: Date = new Date()): Todo {
  if (todo.status === status) return todo;
  const timestamp = now.toISOString();
  return {
    ...todo,
    status,
    completedAt: status === 'done' ? timestamp : null,
    updatedAt: timestamp,
  };
}

/** Change some fields. Returns the same object if every value is already the same. */
export function patchTodo(
  todo: Todo,
  patch: Partial<Omit<Todo, 'id' | 'updatedAt'>>,
  now: Date = new Date(),
): Todo {
  const keys = Object.keys(patch) as (keyof typeof patch)[];
  if (keys.every((key) => todo[key] === patch[key])) return todo;
  return { ...todo, ...patch, updatedAt: now.toISOString() };
}

/** Move to a folder. Returns the same object if the folder is the same. */
export function moveTodoToFolder(
  todo: Todo,
  folderId: string | null,
  now: Date = new Date(),
): Todo {
  return patchTodo(todo, { folderId }, now);
}

export function isTrashed(todo: Todo): boolean {
  return todo.deletedAt !== null;
}

/** Move to the trash. The folder and status are kept, so restoring puts it back in the same place. */
export function moveTodoToTrash(todo: Todo, now: Date = new Date()): Todo {
  if (isTrashed(todo)) return todo;
  const timestamp = now.toISOString();
  return { ...todo, deletedAt: timestamp, updatedAt: timestamp };
}

export function restoreTodoFromTrash(todo: Todo, now: Date = new Date()): Todo {
  return patchTodo(todo, { deletedAt: null }, now);
}

/** Days until a task in the trash is deleted automatically (rounded up). 0 means it is due for deletion. */
export function daysUntilPurge(todo: Todo, now: Date = new Date()): number {
  if (todo.deletedAt === null) return Number.POSITIVE_INFINITY;
  const purgeAt = Date.parse(todo.deletedAt) + TRASH_RETENTION_DAYS * DAY_MS;
  return Math.max(0, Math.ceil((purgeAt - now.getTime()) / DAY_MS));
}

export function shouldPurge(todo: Todo, now: Date = new Date()): boolean {
  return isTrashed(todo) && daysUntilPurge(todo, now) === 0;
}

/**
 * Convert an external value (an imported file) into a Todo.
 * Returns null if a required field (id / title / createdAt / updatedAt) is missing,
 * and fills optional fields with defaults. Unknown fields are dropped.
 */
export function toTodo(value: unknown): Todo | null {
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;

  if (typeof v.id !== 'string' || v.id === '') return null;
  if (typeof v.title !== 'string' || v.title.trim() === '') return null;
  if (!isIsoDateTime(v.createdAt) || !isIsoDateTime(v.updatedAt)) return null;

  const status: TodoStatus = isStatus(v.status) ? v.status : 'todo';
  const dueDate = isDateString(v.dueDate) ? v.dueDate : null;
  return {
    id: v.id,
    title: v.title.trim(),
    memo: typeof v.memo === 'string' ? v.memo : '',
    status,
    priority: isPriority(v.priority) ? v.priority : 'medium',
    dueDate,
    tags: Array.isArray(v.tags)
      ? normalizeTags(v.tags.filter((tag): tag is string => typeof tag === 'string'))
      : [],
    // Whether the folder exists is not checked here (sanitizeTodoFolders does)
    folderId: typeof v.folderId === 'string' && v.folderId !== '' ? v.folderId : null,
    customOrder:
      typeof v.customOrder === 'number' && Number.isSafeInteger(v.customOrder) && v.customOrder >= 0
        ? v.customOrder
        : null,
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
    completedAt: status === 'done' && isIsoDateTime(v.completedAt) ? v.completedAt : null,
    // Older data lacks this, so when missing it is read as not in the trash
    deletedAt: isIsoDateTime(v.deletedAt) ? v.deletedAt : null,
    // Older data lacks this, so when missing it is read as not repeating
    repeat: toRepeat(v.repeat, dueDate),
  };
}

export type DueStatus = 'overdue' | 'today' | 'upcoming' | 'none';

/** Whether an incomplete todo's due date has passed or is today. 'none' for completed ones. */
export function getDueStatus(todo: Todo, today: string): DueStatus {
  if (todo.status === 'done' || todo.dueDate === null) return 'none';
  if (todo.dueDate < today) return 'overdue';
  if (todo.dueDate === today) return 'today';
  return 'upcoming';
}

/** The next occurrence of a repeating task. It inherits the content and repeat, and starts as 未着手. */
export function createNextOccurrence(todo: Todo, now: Date = new Date()): Todo | null {
  if (todo.repeat === null || todo.dueDate === null) return null;
  const timestamp = now.toISOString();
  return {
    ...todo,
    id: crypto.randomUUID(),
    status: 'todo',
    dueDate: nextDueDate(todo.dueDate, todo.repeat, toLocalDateString(now)),
    customOrder: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: null,
    deletedAt: null,
  };
}
