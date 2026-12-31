import { useState } from 'react';
import {
  FaArrowDown,
  FaArrowUp,
  FaFlag,
  FaFolder,
  FaGripVertical,
  FaPen,
  FaRedo,
  FaTrash,
} from 'react-icons/fa';
import { DueDateChip } from '~/components/todo/due-date-chip';
import { TitleInput } from '~/components/todo/inline-edit';
import { LabelOptions } from '~/components/todo/label-options';
import { TodoForm } from '~/components/todo/todo-form';
import { TodoMemo } from '~/components/todo/todo-memo';
import { TodoTags } from '~/components/todo/todo-tags';
import { cn } from '~/lib/cn';
import { t } from '~/lib/i18n';
import { iconButtonClass } from '~/lib/styles';
import { setDraggedTodo } from '~/lib/todo-drag';
import type { DropPosition } from '~/lib/todo-order';
import type { Folder } from '~/types/folder';
import { REPEAT_LABELS } from '~/types/repeat';
import {
  PRIORITIES,
  PRIORITY_LABELS,
  type Priority,
  STATUS_LABELS,
  STATUSES,
  type Todo,
  type TodoInput,
  type TodoStatus,
} from '~/types/todo';

const PRIORITY_CLASSES: Record<Priority, string> = {
  high: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  low: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const STATUS_CLASSES: Record<TodoStatus, string> = {
  todo: 'border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200',
  in_progress:
    'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300',
  on_hold:
    'border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-300',
  done: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
};

/** What can be done to an item. TodoList passes these through from the page */
export interface TodoItemActions {
  onStatusChange: (id: string, status: TodoStatus) => void;
  /** Blank titles are ignored */
  onTitleChange: (id: string, title: string) => void;
  /** An empty memo removes it */
  onMemoChange: (id: string, memo: string) => void;
  onPriorityChange: (id: string, priority: Priority) => void;
  /** A null dueDate removes the due date */
  onDueDateChange: (id: string, dueDate: string | null) => void;
  onEdit: (id: string, input: TodoInput) => Promise<void>;
  onRemove: (id: string) => void;
  onTagClick: (tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
}

interface TodoItemProps extends TodoItemActions {
  todo: Todo;
  today: string;
  tagSuggestions: string[];
  folders: Folder[];
  /** The folder path to show. null when it is the folder being viewed */
  folderPath: string | null;
  dropPosition?: DropPosition;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function TodoItem({
  todo,
  today,
  tagSuggestions,
  folders,
  folderPath,
  onStatusChange,
  onTitleChange,
  onMemoChange,
  onPriorityChange,
  onDueDateChange,
  onEdit,
  onRemove,
  onTagClick,
  onRemoveTag,
  dropPosition,
  onMoveUp,
  onMoveDown,
}: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [dragging, setDragging] = useState(false);
  const done = todo.status === 'done';

  if (editing) {
    return (
      <li className="rounded-lg border border-blue-300 bg-white p-3 dark:border-blue-800 dark:bg-slate-900">
        <TodoForm
          initial={{ ...todo, repeat: todo.repeat?.frequency ?? null }}
          initialStatus={todo.status}
          submitLabel={t('保存')}
          tagSuggestions={tagSuggestions}
          folders={folders}
          onSubmit={async (input, status) => {
            await onEdit(todo.id, input);
            // Goes through the status change after the edit, so completing a repeating task creates the next
            // occurrence from the edited due date and offers undo, the same as changing it from the list
            if (status && status !== todo.status) onStatusChange(todo.id, status);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    // Can be dragged onto the folder pane to move it to another folder.
    // A grid so that the rows under the title also use the width under the action buttons
    <li
      data-todo-id={todo.id}
      className={cn(
        'group/item grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900',
        done && 'opacity-60',
        dragging && 'border-dashed border-blue-400 opacity-40',
        dropPosition === 'before' && 'border-t-4 border-t-blue-500',
        dropPosition === 'after' && 'border-b-4 border-b-blue-500',
      )}
    >
      {/* The folder comes first, like a breadcrumb, so the status row below has room to fit on one line.
          It is placed after the checkbox's column, so the checkbox and buttons line up with the title */}
      {folderPath && (
        <p
          className="col-span-2 col-start-2 mb-0.5 flex min-w-0 items-center gap-1 text-xs text-slate-500 dark:text-slate-400"
          title={folderPath}
        >
          <FaFolder className="shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
          <span className="sr-only">{t('フォルダ: ')}</span>
          <span className="truncate">{folderPath}</span>
        </p>
      )}
      <input
        type="checkbox"
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-blue-600"
        checked={done}
        // Unchecking done returns it to 未着手
        onChange={() => onStatusChange(todo.id, done ? 'todo' : 'done')}
        aria-label={t(done ? '「{0}」を未着手に戻す' : '「{0}」を完了にする', [todo.title])}
      />

      <section
        aria-label={t('「{0}」のヘッダー', [todo.title])}
        // Not draggable while the title is being edited, so text in the input can be selected with the mouse
        draggable={!editingTitle}
        onDragStart={(event) => {
          setDraggedTodo(event.dataTransfer, todo.id, todo.title);
          setDragging(true);
        }}
        onDragEnd={() => setDragging(false)}
        className="flex min-w-0 items-start gap-2 lg:cursor-grab lg:active:cursor-grabbing"
      >
        <FaGripVertical
          className="mt-1 hidden shrink-0 text-slate-300 group-hover/item:text-slate-500 lg:block dark:text-slate-600 dark:group-hover/item:text-slate-400"
          aria-hidden="true"
        />
        {editingTitle ? (
          <TitleInput
            title={todo.title}
            onSave={(title) => {
              onTitleChange(todo.id, title);
              setEditingTitle(false);
            }}
            onCancel={() => setEditingTitle(false)}
          />
        ) : (
          // A button rather than a clickable text, so the title can also be edited by keyboard.
          // The same outline as the memo on hover, and on keyboard focus. The negative margin keeps the text in place
          <button
            type="button"
            className={cn(
              '-mx-1 min-w-0 cursor-text break-words rounded px-1 text-left font-medium transition-colors hover:bg-slate-50 hover:ring-1 hover:ring-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 dark:hover:bg-white/5 dark:hover:ring-slate-700',
              done && 'line-through',
            )}
            onClick={() => setEditingTitle(true)}
            title={t('クリックしてタイトルを編集')}
          >
            {todo.title}
          </button>
        )}
      </section>

      <div className="flex shrink-0">
        {onMoveUp && (
          <button
            type="button"
            className={iconButtonClass}
            onClick={onMoveUp}
            aria-label={t('「{0}」を上へ移動', [todo.title])}
            title={t('上へ移動')}
          >
            <FaArrowUp aria-hidden="true" />
          </button>
        )}
        {onMoveDown && (
          <button
            type="button"
            className={iconButtonClass}
            onClick={onMoveDown}
            aria-label={t('「{0}」を下へ移動', [todo.title])}
            title={t('下へ移動')}
          >
            <FaArrowDown aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className={iconButtonClass}
          onClick={() => setEditing(true)}
          aria-label={t('「{0}」を編集', [todo.title])}
        >
          <FaPen aria-hidden="true" />
        </button>
        <button
          type="button"
          className={cn(iconButtonClass, 'hover:text-red-600 dark:hover:text-red-400')}
          onClick={() => onRemove(todo.id)}
          aria-label={t('「{0}」をゴミ箱に移動', [todo.title])}
          title={t('ゴミ箱に移動')}
        >
          <FaTrash aria-hidden="true" />
        </button>
      </div>

      {/* The status, priority, due date, and repeat come before the tags and memo, so they stay in the same place
          whatever the memo's length */}
      <div className="col-span-2 col-start-2 mt-1.5 flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <select
            className={cn(
              'cursor-pointer rounded border px-1 py-0.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40',
              STATUS_CLASSES[todo.status],
            )}
            value={todo.status}
            onChange={(event) => onStatusChange(todo.id, event.target.value as TodoStatus)}
            aria-label={t('「{0}」のステータス', [todo.title])}
          >
            <LabelOptions values={STATUSES} labels={STATUS_LABELS} />
          </select>
          {/* Only the icon and the level, so the row fits on one line on narrow screens. The select's name says 優先度 */}
          <span
            className={cn(
              'inline-flex items-center rounded pl-1.5 focus-within:ring-2 focus-within:ring-blue-500/40',
              PRIORITY_CLASSES[todo.priority],
            )}
            title={t('優先度')}
          >
            <FaFlag className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            <select
              className="cursor-pointer bg-transparent py-0.5 pr-1 pl-1 font-medium focus:outline-none"
              value={todo.priority}
              onChange={(event) => onPriorityChange(todo.id, event.target.value as Priority)}
              aria-label={t('「{0}」の優先度', [todo.title])}
            >
              <LabelOptions values={PRIORITIES} labels={PRIORITY_LABELS} />
            </select>
          </span>
          <DueDateChip todo={todo} today={today} onChange={onDueDateChange} />
          {todo.repeat && (
            <span className="inline-flex items-center gap-1 rounded bg-teal-50 px-1.5 py-0.5 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
              <FaRedo className="h-2.5 w-2.5" aria-hidden="true" />
              <span className="sr-only">{t('繰り返し: ')}</span>
              {t(REPEAT_LABELS[todo.repeat.frequency])}
            </span>
          )}
        </div>
        <TodoTags todo={todo} onTagClick={onTagClick} onRemoveTag={onRemoveTag} />
        <TodoMemo todo={todo} onChange={onMemoChange} />
      </div>
    </li>
  );
}
