import { useCallback, useState } from 'react';
import type { Feedback } from '~/hooks/use-feedback';
import type { ImportMode, UseTodos } from '~/hooks/use-todos';
import { downloadExport, ImportError, type ParsedImport, parseImport } from '~/lib/export-import';
import { t } from '~/lib/i18n';

interface PendingImport extends ParsedImport {
  fileName: string;
}

interface UseDataActionsOptions {
  /** Called after all data was deleted */
  onCleared: () => void;
}

/** Exporting, importing, and deleting all the data, with the file waiting for the choice in the import dialog. */
export function useDataActions(
  store: UseTodos,
  { showInfo, showError, clearNotice, confirm }: Feedback,
  { onCleared }: UseDataActionsOptions,
) {
  const { allTodos, folders } = store;
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  // The dialog moves focus again when this changes, so it must stay the same function
  const cancelImport = useCallback(() => setPendingImport(null), []);

  // Also export tasks in the trash (so they can be restored with deletedAt)
  const exportData = () => downloadExport({ todos: allTodos, folders });

  const readImportFile = async (file: File) => {
    try {
      const parsed = parseImport(await file.text());
      setPendingImport({ ...parsed, fileName: file.name });
      clearNotice();
    } catch (e) {
      showError(e instanceof ImportError ? e.message : t('ファイルを読み込めませんでした。'));
    }
  };

  const confirmImport = async (mode: ImportMode) => {
    if (!pendingImport) return;
    const { todos, folders } = pendingImport;
    setPendingImport(null);
    await store.importData({ todos, folders }, mode);
    showInfo(
      t('TODO {0} 件とフォルダ {1} 件をインポートしました。', [todos.length, folders.length]),
    );
  };

  // Deletes every todo (including the trash) and folder; settings such as language and theme are kept
  const clearAll = () => {
    confirm({
      title: t('すべてのデータを削除しますか？'),
      details: [
        t('TODO {0} 件（ゴミ箱を含む）とフォルダ {1} 件が削除されます。', [
          allTodos.length,
          folders.length,
        ]),
        t('この操作は元に戻せません。必要なら先にエクスポートしてください。'),
      ],
      confirmLabel: t('すべて削除'),
      onConfirm: () =>
        void store.clearAllData().then(() => {
          onCleared();
          showInfo(t('すべてのデータを削除しました。'));
        }),
    });
  };

  // Returns to the first visit: data and settings are deleted and the page reloads with the samples
  const resetApp = () => {
    confirm({
      title: t('アプリを初期化しますか？'),
      details: [
        t(
          'TODO とフォルダ、言語・テーマ・表示の設定がすべて削除され、最初に開いたときの状態（サンプル入り）に戻ります。',
        ),
        t('この操作は元に戻せません。必要なら先にエクスポートしてください。'),
      ],
      confirmLabel: t('初期化'),
      onConfirm: () => void store.resetApp(),
    });
  };

  return {
    isEmpty: allTodos.length === 0 && folders.length === 0,
    exportData,
    pendingImport,
    readImportFile,
    confirmImport,
    cancelImport,
    clearAll,
    resetApp,
  };
}
