import { useCallback, useEffect, useRef, useState } from 'react';
import { clearSettings, reloadPage, setResetting } from '~/lib/app-reset';
import { t } from '~/lib/i18n';
import { deleteDatabase, deleteTodos, getAll, type StoredData } from '~/lib/todo-db';
import { shouldPurge } from '~/types/todo';

// Reload when another tab in the same browser makes changes
const CHANNEL_NAME = 'todo-changes';

export const EMPTY_DATA: StoredData = { todos: [], folders: [] };

/** Loads the data from IndexedDB, saves changes to it, and keeps other tabs in sync. */
export function useStoredData() {
  const [data, setData] = useState<StoredData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // So that async work always reads the latest data
  const dataRef = useRef<StoredData>(EMPTY_DATA);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const apply = useCallback((next: StoredData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  const reload = useCallback(async () => {
    try {
      const loaded = await getAll();
      // Delete forever, on open, tasks whose time in the trash has expired
      const expired = loaded.todos.filter((todo) => shouldPurge(todo)).map((todo) => todo.id);
      if (expired.length > 0) {
        const ids = new Set(expired);
        loaded.todos = loaded.todos.filter((todo) => !ids.has(todo.id));
        // Show the loaded data even if deletion fails (retry the next time the app opens)
        void deleteTodos(expired).catch(() => {});
      }
      apply(loaded);
      setError(null);
    } catch {
      setError(
        t('データを読み込めませんでした。ブラウザの設定で保存が許可されているか確認してください。'),
      );
    } finally {
      setIsLoading(false);
    }
  }, [apply]);

  useEffect(() => {
    void reload();
    // Request persistence so the browser does not clear storage on its own (behavior is the same if refused)
    void navigator.storage?.persist?.().catch(() => {});

    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(CHANNEL_NAME);
    // After another tab resets the app, reopen with the reset settings as well as the data
    channel.onmessage = (event) => (event.data === 'reset' ? reloadPage() : void reload());
    channelRef.current = channel;
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [reload]);

  /** Update the UI first, then save. If saving fails, revert to the DB contents. */
  const commit = useCallback(
    async (next: StoredData, persist: () => Promise<void>) => {
      apply(next);
      try {
        await persist();
        setError(null);
        channelRef.current?.postMessage('changed');
      } catch {
        setError(t('保存できませんでした。もう一度お試しください。'));
        await reload();
      }
    },
    [apply, reload],
  );

  const resetApp = useCallback(async () => {
    setResetting(true);
    try {
      await deleteDatabase();
    } catch {
      setResetting(false);
      setError(t('初期化できませんでした。もう一度お試しください。'));
      await reload();
      return;
    }
    clearSettings();
    channelRef.current?.postMessage('reset');
    reloadPage();
  }, [reload]);

  return { data, dataRef, isLoading, error, commit, resetApp };
}
