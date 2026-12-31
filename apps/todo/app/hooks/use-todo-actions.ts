import type { Feedback } from '~/hooks/use-feedback';
import type { UseTodos } from '~/hooks/use-todos';
import { formatFolderPath } from '~/lib/folder-tree';
import { t } from '~/lib/i18n';
import type { Todo, TodoStatus } from '~/types/todo';

/** Actions on tasks that announce the result, offer undo, or ask for confirmation first. */
export function useTodoActions(store: UseTodos, { showInfo, clearNotice, confirm }: Feedback) {
  const { todos, trash, folders } = store;

  const moveToFolder = async (todoId: string, folderId: string | null) => {
    const todo = todos.find((todo) => todo.id === todoId);
    if (!todo || todo.folderId === folderId) return;
    await store.moveTodo(todoId, folderId);
    const destination = folderId === null ? t('未分類') : formatFolderPath(folders, folderId);
    showInfo(t('「{0}」を「{1}」に移動しました。', [todo.title, destination]));
  };

  // Completing a repeating task creates the next occurrence, which the notification's 「元に戻す」 can undo
  const changeStatus = async (id: string, status: TodoStatus) => {
    const previous = todos.find((todo) => todo.id === id);
    const created = await store.changeStatus(id, status);
    if (!previous || !created?.dueDate) return;
    showInfo(
      t('「{0}」の次の回を {1} に追加しました。', [
        created.title,
        created.dueDate.replaceAll('-', '/'),
      ]),
      () => {
        void store.undoRepeat(previous, created.id);
        showInfo(t('「{0}」を元に戻しました。', [previous.title]));
      },
    );
  };

  /** The notification names the task when title is given, and shows the count otherwise */
  const restore = async (ids: readonly string[], title?: string) => {
    const count = await store.restoreTodos(ids);
    // Say nothing when 「元に戻す」 is pressed on an old notification after deleting forever or after already restoring
    if (count === 0) return clearNotice();
    showInfo(
      title === undefined
        ? t('{0} 件を元に戻しました。', [count])
        : t('「{0}」を元に戻しました。', [title]),
    );
  };

  // Move to the trash without confirmation; the notification's 「元に戻す」 can undo it
  const remove = async (id: string) => {
    const todo = todos.find((todo) => todo.id === id);
    if (!todo) return;
    await store.removeTodo(id);
    showInfo(
      t('「{0}」をゴミ箱に移動しました。', [todo.title]),
      () => void restore([id], todo.title),
    );
  };

  /** Move the completed ones among the given tasks to the trash */
  const removeCompleted = async (scope: readonly Todo[]) => {
    const ids = await store.removeCompleted(scope.map((todo) => todo.id));
    if (ids.length === 0) return;
    showInfo(t('完了済みの {0} 件をゴミ箱に移動しました。', [ids.length]), () => void restore(ids));
  };

  // Deleting forever cannot be undone, so this one asks for confirmation
  const deleteForever = (todo: Todo) => {
    confirm({
      title: t('「{0}」を完全に削除しますか？', [todo.title]),
      details: [t('この操作は元に戻せません。')],
      confirmLabel: t('完全に削除'),
      onConfirm: () => void store.deleteTodosForever([todo.id]),
    });
  };

  const emptyTrash = () => {
    confirm({
      title: t('ゴミ箱の {0} 件を完全に削除しますか？', [trash.length]),
      details: [t('この操作は元に戻せません。')],
      confirmLabel: t('空にする'),
      onConfirm: () => void store.emptyTrash(),
    });
  };

  return {
    moveToFolder,
    changeStatus,
    restore,
    remove,
    removeCompleted,
    deleteForever,
    emptyTrash,
  };
}
