import { useCallback, useState } from 'react';
import type { Feedback } from '~/hooks/use-feedback';
import type { UseTodos } from '~/hooks/use-todos';
import {
  type FolderDropPosition,
  formatFolderPath,
  getDropParentId,
  getSubtreeIds,
  wouldCreateCycle,
} from '~/lib/folder-tree';
import { t } from '~/lib/i18n';
import type { Folder, FolderInput } from '~/types/folder';

type FolderDialogState =
  { mode: 'create'; parentId: string | null } | { mode: 'edit'; folder: Folder };

interface UseFolderActionsOptions {
  /** Show the folders inside the given one */
  expandFolder: (id: string) => void;
  selectFolder: (id: string) => void;
}

/** Creating, editing, moving, and deleting folders, with the state of the create and edit dialog. */
export function useFolderActions(
  store: UseTodos,
  { showInfo, confirm }: Feedback,
  { expandFolder, selectFolder }: UseFolderActionsOptions,
) {
  const { todos, folders } = store;
  const [dialog, setDialog] = useState<FolderDialogState | null>(null);
  // The dialog moves focus again when this changes, so it must stay the same function
  const closeDialog = useCallback(() => setDialog(null), []);

  const submit = async (input: FolderInput) => {
    if (!dialog) return;
    setDialog(null);
    if (dialog.mode === 'edit') {
      await store.editFolder(dialog.folder.id, input);
      return;
    }
    const folder = await store.addFolder(input);
    // Expand the parent first so the created folder is visible, then select it
    if (input.parentId !== null) expandFolder(input.parentId);
    selectFolder(folder.id);
  };

  const move = async (folderId: string, targetId: string | null, position: FolderDropPosition) => {
    const folder = folders.find((f) => f.id === folderId);
    const target = targetId === null ? null : folders.find((f) => f.id === targetId);
    if (!folder || target === undefined) return;
    const parentId = getDropParentId(target, position);
    // A folder cannot go under itself or its descendants (moveFolder ignores it, and nothing is announced)
    if (wouldCreateCycle(folders, folderId, parentId)) return;
    await store.moveFolder(folderId, targetId, position);
    // Reordering among the same siblings is visible as it is, so only a move to another parent is announced
    if (parentId === folder.parentId) return;
    // Expand the new parent so the moved folder stays visible
    if (parentId !== null) expandFolder(parentId);
    const destination = parentId === null ? t('最上位') : formatFolderPath(folders, parentId);
    showInfo(t('「{0}」を「{1}」に移動しました。', [folder.name, destination]));
  };

  const remove = (folder: Folder) => {
    const ids = getSubtreeIds(folders, folder.id);
    const subfolderCount = ids.size - 1;
    const todoCount = todos.filter(
      (todo) => todo.folderId !== null && ids.has(todo.folderId),
    ).length;
    const details: string[] = [];
    if (subfolderCount > 0)
      details.push(t('中のフォルダ {0} 件も削除されます。', [subfolderCount]));
    if (todoCount > 0) details.push(t('中の TODO {0} 件は未分類に移ります。', [todoCount]));
    confirm({
      title: t('フォルダ「{0}」を削除しますか？', [folder.name]),
      details,
      confirmLabel: t('削除'),
      onConfirm: () => void store.removeFolder(folder.id),
    });
  };

  return {
    dialog,
    openCreateDialog: (parentId: string | null) => setDialog({ mode: 'create', parentId }),
    openEditDialog: (folder: Folder) => setDialog({ mode: 'edit', folder }),
    closeDialog,
    submit,
    move,
    remove,
  };
}
