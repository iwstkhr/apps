import { useState } from 'react';
import { FaRegStickyNote } from 'react-icons/fa';
import { MemoInput } from '~/components/todo/inline-edit';
import { MarkdownMemo } from '~/components/todo/markdown-memo';
import { t } from '~/lib/i18n';
import type { Todo } from '~/types/todo';

interface TodoMemoProps {
  todo: Todo;
  /** An empty memo removes it */
  onChange: (id: string, memo: string) => void;
}

/** The memo of an item, edited in place. Without a memo it shows メモを追加 */
export function TodoMemo({ todo, onChange }: TodoMemoProps) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <MemoInput
        memo={todo.memo}
        onSave={(memo) => {
          onChange(todo.id, memo);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  if (!todo.memo) {
    return (
      // Shown where the memo goes, so it reads as an empty memo that can be filled
      <button
        type="button"
        className="flex w-full cursor-text items-center gap-1.5 rounded border border-dashed border-slate-300 px-2 py-1 text-left text-sm text-slate-400 hover:border-slate-400 hover:text-slate-600 dark:border-slate-700 dark:text-slate-500 dark:hover:border-slate-500 dark:hover:text-slate-300"
        onClick={() => setEditing(true)}
        aria-label={t('「{0}」にメモを追加', [todo.title])}
      >
        <FaRegStickyNote className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{t('メモを追加')}</span>
      </button>
    );
  }

  return (
    // The memo can hold links, so it cannot be a button. Keyboard users edit it with the edit button.
    // On hover a solid outline shows it can be edited. A ring keeps the text from moving, and solid rather than
    // dashed, since a dashed outline marks an empty slot such as メモを追加. Touch screens have no hover
    // biome-ignore lint/a11y/useKeyWithClickEvents: the edit button offers the same by keyboard
    // biome-ignore lint/a11y/noStaticElementInteractions: see above
    <div
      className="-mx-1.5 cursor-text rounded px-1.5 pb-1 transition-colors hover:bg-slate-50 hover:ring-1 hover:ring-slate-300 dark:hover:bg-white/5 dark:hover:ring-slate-700"
      title={t('クリックしてメモを編集')}
      onClick={(event) => {
        // Links, task boxes, and 続きを読む keep working, and selecting text to copy it does not start editing
        if ((event.target as Element).closest('a, button, input')) return;
        if (window.getSelection()?.toString()) return;
        setEditing(true);
      }}
    >
      <MarkdownMemo onChange={(memo) => onChange(todo.id, memo)}>{todo.memo}</MarkdownMemo>
    </div>
  );
}
