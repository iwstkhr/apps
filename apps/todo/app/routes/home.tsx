import { type CSSProperties, useCallback, useEffect, useMemo, useState } from 'react';
import { ImportDialog } from '~/components/data/import-dialog';
import { FolderDialog } from '~/components/folder/folder-dialog';
import { FolderSidebar } from '~/components/folder/folder-sidebar';
import { AppHeader } from '~/components/layout/app-header';
import { type Confirmation, ConfirmDialog } from '~/components/layout/confirm-dialog';
import { type Notice, NoticeBar } from '~/components/layout/notice-bar';
import { SidebarPanel } from '~/components/layout/sidebar-panel';
import { SidebarResizer } from '~/components/layout/sidebar-resizer';
import { StatusTabs } from '~/components/todo/status-tabs';
import { TodoForm } from '~/components/todo/todo-form';
import { TodoList } from '~/components/todo/todo-list';
import { TodoToolbar } from '~/components/todo/todo-toolbar';
import { TrashList } from '~/components/todo/trash-list';
import { ViewHeading } from '~/components/todo/view-heading';
import { type ImportMode, useTodos } from '~/hooks/use-todos';
import { SIDEBAR_WIDTH, type SidebarSelection, useViewState } from '~/hooks/use-view-state';
import { downloadExport, ImportError, type ParsedImport, parseImport } from '~/lib/export-import';
import {
  countOpenByFolder,
  type FolderDropPosition,
  filterByFolder,
  formatFolderPath,
  getSubtreeIds,
  isBuiltInSelection,
  wouldCreateCycle,
} from '~/lib/folder-tree';
import { APP_DESCRIPTION, applyLanguage, appTitle, t, useLanguage } from '~/lib/i18n';
import { secondaryButtonClass } from '~/lib/styles';
import {
  applyFilters,
  collectTags,
  countByStatus,
  countOpenByPriority,
  DEFAULT_FILTERS,
  type TodoFilters,
} from '~/lib/todo-filters';
import type { Folder, FolderInput } from '~/types/folder';
import { getDueStatus, type Todo, type TodoStatus, toLocalDateString } from '~/types/todo';
import type { Route } from './+types/home';

export function meta(_args: Route.MetaArgs) {
  return [
    // Render in Japanese first; after rendering, applyLanguage() switches to the chosen language
    { title: appTitle('ja') },
    {
      name: 'description',
      content: APP_DESCRIPTION,
    },
  ];
}

interface PendingImport extends ParsedImport {
  fileName: string;
}

type FolderDialogState =
  { mode: 'create'; parentId: string | null } | { mode: 'edit'; folder: Folder };

export default function Home() {
  // Re-render the whole page when the language changes (each component renders text in the current language with t())
  const language = useLanguage();
  useEffect(() => applyLanguage(language), [language]);
  const {
    todos,
    trash,
    allTodos,
    folders,
    isLoading,
    error,
    addTodo,
    editTodo,
    changeStatus,
    undoRepeat,
    changeTitle,
    changeMemo,
    changePriority,
    changeDueDate,
    removeTag,
    moveTodo,
    reorderTodo,
    removeTodo,
    removeCompleted,
    restoreTodos,
    deleteTodosForever,
    emptyTrash,
    addFolder,
    editFolder,
    moveFolder,
    removeFolder,
    importData,
    clearAllData,
    resetApp,
  } = useTodos();
  const [filters, setFilters] = useState<TodoFilters>(DEFAULT_FILTERS);
  const {
    selectedPriority,
    setSelectedPriority,
    selectedFolder,
    setSelectedFolder,
    collapsedFolders,
    setCollapsedFolders,
    sidebarWidth,
    setSidebarWidth,
    sort,
    setSort,
  } = useViewState();
  const [showFolders, setShowFolders] = useState(false);
  const closeMenu = useCallback(() => setShowFolders(false), []);
  const [folderDialog, setFolderDialog] = useState<FolderDialogState | null>(null);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  // Confirmation shown before irreversible actions
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const closeConfirmation = useCallback(() => setConfirmation(null), []);
  const [notice, setNotice] = useState<Notice | null>(null);
  const showInfo = (text: string, undo?: () => void) => setNotice({ kind: 'info', text, undo });

  // When the selected folder is deleted (including from another tab), return to すべて
  const selection =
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
  const folderTodos = useMemo(() => {
    if (selectedPriority !== null)
      return todos.filter((todo) => todo.priority === selectedPriority);
    if (selection === null) return overdueTodos;
    return filterByFolder(todos, folders, selection);
  }, [todos, folders, selection, selectedPriority, overdueTodos]);
  const visibleTodos = useMemo(
    () => applyFilters(folderTodos, { ...filters, sort }),
    [folderTodos, filters, sort],
  );
  const counts = useMemo(() => countByStatus(folderTodos), [folderTodos]);
  const doneCount = counts.done;

  const selectFolder = (next: SidebarSelection) => {
    setSelectedPriority(null);
    setSelectedFolder(next);
    setShowFolders(false);
  };

  const toggleCollapsed = useCallback(
    (id: string) =>
      setCollapsedFolders((current) => {
        const next = new Set(current);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    [setCollapsedFolders],
  );

  const expandFolder = (id: string) =>
    setCollapsedFolders((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });

  const handleDropTodo = async (todoId: string, folderId: string | null) => {
    const todo = todos.find((todo) => todo.id === todoId);
    if (!todo || todo.folderId === folderId) return;
    await moveTodo(todoId, folderId);
    const destination = folderId === null ? t('未分類') : formatFolderPath(folders, folderId);
    showInfo(t('「{0}」を「{1}」に移動しました。', [todo.title, destination]));
  };

  const handleMoveFolder = async (
    folderId: string,
    targetId: string | null,
    position: FolderDropPosition,
  ) => {
    const folder = folders.find((f) => f.id === folderId);
    const target = targetId === null ? null : folders.find((f) => f.id === targetId);
    if (!folder || target === undefined) return;
    const parentId = target === null ? null : position === 'inside' ? target.id : target.parentId;
    // A folder cannot go under itself or its descendants (moveFolder ignores it, and nothing is announced)
    if (wouldCreateCycle(folders, folderId, parentId)) return;
    await moveFolder(folderId, targetId, position);
    // Reordering among the same siblings is visible as it is, so only a move to another parent is announced
    if (parentId === folder.parentId) return;
    // Expand the new parent so the moved folder stays visible
    if (parentId !== null) expandFolder(parentId);
    const destination = parentId === null ? t('最上位') : formatFolderPath(folders, parentId);
    showInfo(t('「{0}」を「{1}」に移動しました。', [folder.name, destination]));
  };

  const handleFolderSubmit = async (input: FolderInput) => {
    if (!folderDialog) return;
    setFolderDialog(null);
    if (folderDialog.mode === 'edit') {
      await editFolder(folderDialog.folder.id, input);
      return;
    }
    const folder = await addFolder(input);
    // Expand the parent first so the created folder is visible, then select it
    if (input.parentId !== null) expandFolder(input.parentId);
    selectFolder(folder.id);
  };

  const handleRemoveFolder = (folder: Folder) => {
    const ids = getSubtreeIds(folders, folder.id);
    const subfolderCount = ids.size - 1;
    const todoCount = todos.filter(
      (todo) => todo.folderId !== null && ids.has(todo.folderId),
    ).length;
    const details: string[] = [];
    if (subfolderCount > 0)
      details.push(t('中のフォルダ {0} 件も削除されます。', [subfolderCount]));
    if (todoCount > 0) details.push(t('中の TODO {0} 件は未分類に移ります。', [todoCount]));
    setConfirmation({
      title: t('フォルダ「{0}」を削除しますか？', [folder.name]),
      details,
      confirmLabel: t('削除'),
      onConfirm: () => void removeFolder(folder.id),
    });
  };

  const handleImportFile = async (file: File) => {
    try {
      const parsed = parseImport(await file.text());
      setPendingImport({ ...parsed, fileName: file.name });
      setNotice(null);
    } catch (e) {
      setNotice({
        kind: 'error',
        text: e instanceof ImportError ? e.message : t('ファイルを読み込めませんでした。'),
      });
    }
  };

  const handleImportConfirm = async (mode: ImportMode) => {
    if (!pendingImport) return;
    const { todos: importedTodos, folders: importedFolders } = pendingImport;
    setPendingImport(null);
    await importData({ todos: importedTodos, folders: importedFolders }, mode);
    showInfo(
      t('TODO {0} 件とフォルダ {1} 件をインポートしました。', [
        importedTodos.length,
        importedFolders.length,
      ]),
    );
  };

  const cancelImport = useCallback(() => setPendingImport(null), []);
  const cancelFolderDialog = useCallback(() => setFolderDialog(null), []);

  // Completing a repeating task creates the next occurrence, which the notification's 「元に戻す」 can undo
  const handleStatusChange = async (id: string, status: TodoStatus) => {
    const previous = todos.find((todo) => todo.id === id);
    const created = await changeStatus(id, status);
    if (!previous || !created?.dueDate) return;
    showInfo(
      t('「{0}」の次の回を {1} に追加しました。', [
        created.title,
        created.dueDate.replaceAll('-', '/'),
      ]),
      () => {
        void undoRepeat(previous, created.id);
        showInfo(t('「{0}」を元に戻しました。', [previous.title]));
      },
    );
  };

  // Move to the trash without confirmation; the notification's 「元に戻す」 can undo it
  const handleRemove = async (id: string) => {
    const todo = todos.find((todo) => todo.id === id);
    if (!todo) return;
    await removeTodo(id);
    showInfo(
      t('「{0}」をゴミ箱に移動しました。', [todo.title]),
      () => void handleRestore([id], todo.title),
    );
  };

  const handleRemoveCompleted = async () => {
    // As the button's count says, move only the completed tasks in the folder being viewed
    const ids = await removeCompleted(folderTodos.map((todo) => todo.id));
    if (ids.length === 0) return;
    showInfo(
      t('完了済みの {0} 件をゴミ箱に移動しました。', [ids.length]),
      () => void handleRestore(ids),
    );
  };

  /** The notification names the task when title is given, and shows the count otherwise */
  const handleRestore = async (ids: readonly string[], title?: string) => {
    const count = await restoreTodos(ids);
    // Say nothing when 「元に戻す」 is pressed on an old notification after deleting forever or after already restoring
    if (count === 0) return setNotice(null);
    showInfo(
      title === undefined
        ? t('{0} 件を元に戻しました。', [count])
        : t('「{0}」を元に戻しました。', [title]),
    );
  };

  // Deleting forever cannot be undone, so this one asks for confirmation
  const handleDeleteForever = (todo: Todo) => {
    setConfirmation({
      title: t('「{0}」を完全に削除しますか？', [todo.title]),
      details: [t('この操作は元に戻せません。')],
      confirmLabel: t('完全に削除'),
      onConfirm: () => void deleteTodosForever([todo.id]),
    });
  };

  const handleEmptyTrash = () => {
    setConfirmation({
      title: t('ゴミ箱の {0} 件を完全に削除しますか？', [trash.length]),
      details: [t('この操作は元に戻せません。')],
      confirmLabel: t('空にする'),
      onConfirm: () => void emptyTrash(),
    });
  };

  // Deletes every todo (including the trash) and folder; settings such as language and theme are kept
  const handleClearAll = () => {
    setConfirmation({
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
        void clearAllData().then(() => {
          setSelectedPriority(null);
          setSelectedFolder('all');
          showInfo(t('すべてのデータを削除しました。'));
        }),
    });
  };

  // Returns to the first visit: data and settings are deleted and the page reloads with the samples
  const handleResetApp = () => {
    setConfirmation({
      title: t('アプリを初期化しますか？'),
      details: [
        t(
          'TODO とフォルダ、言語・テーマ・表示の設定がすべて削除され、最初に開いたときの状態（サンプル入り）に戻ります。',
        ),
        t('この操作は元に戻せません。必要なら先にエクスポートしてください。'),
      ],
      confirmLabel: t('初期化'),
      onConfirm: () => void resetApp(),
    });
  };

  const isFiltered =
    filters.keyword.trim() !== '' || filters.status !== 'all' || filters.tag !== null;
  const emptyMessage = isFiltered
    ? t('条件に合う TODO はありません。')
    : todos.length === 0
      ? t('TODO はまだありません。上のフォームから追加してください。')
      : t('ここに TODO はありません。');

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader
        menuOpen={showFolders}
        onOpenMenu={() => setShowFolders(true)}
        // Also export tasks in the trash (so they can be restored with deletedAt)
        onExport={() => downloadExport({ todos: allTodos, folders })}
        onImportFile={handleImportFile}
        exportDisabled={allTodos.length === 0 && folders.length === 0}
        onClearAll={handleClearAll}
        onResetApp={handleResetApp}
      />

      <div
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-3 py-4 sm:px-4 lg:grid lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)] lg:items-start lg:gap-6"
        style={{ '--sidebar-width': `${sidebarWidth}px` } as CSSProperties}
      >
        {/* On wide screens, span from below the header to the bottom of the viewport so it stays put while the list scrolls
            (header 3.5rem + 1px border + 1rem padding at top and bottom) */}
        <aside
          id="folder-sidebar"
          className="relative lg:sticky lg:top-[calc(3.5rem+1px+1rem)] lg:mb-0 lg:flex lg:h-[calc(100svh-3.5rem-1px-2rem)] lg:flex-col"
        >
          <SidebarPanel open={showFolders} onClose={closeMenu}>
            <FolderSidebar
              folders={folders}
              openCounts={openCounts}
              overdueCount={overdueTodos.length}
              selectedPriority={selectedPriority}
              priorityCounts={priorityCounts}
              onSelectPriority={(priority) => {
                setSelectedFolder('all');
                setSelectedPriority(priority);
                closeMenu();
              }}
              selection={selection}
              onSelect={selectFolder}
              collapsed={collapsedFolders}
              onToggleCollapsed={toggleCollapsed}
              onAdd={(parentId) => {
                closeMenu();
                setFolderDialog({ mode: 'create', parentId });
              }}
              onEdit={(folder) => {
                closeMenu();
                setFolderDialog({ mode: 'edit', folder });
              }}
              onRemove={handleRemoveFolder}
              onDropTodo={handleDropTodo}
              onMoveFolder={handleMoveFolder}
              trashCount={trash.length}
              onDropTodoToTrash={handleRemove}
              onEmptyTrash={() => {
                closeMenu();
                handleEmptyTrash();
              }}
            />
          </SidebarPanel>
          <SidebarResizer
            width={sidebarWidth}
            min={SIDEBAR_WIDTH.min}
            max={SIDEBAR_WIDTH.max}
            defaultWidth={SIDEBAR_WIDTH.default}
            onChange={setSidebarWidth}
            controls="folder-sidebar"
          />
        </aside>

        {/* The footer also goes in the right column so the folder pane stays fixed to the bottom of the viewport */}
        <div id="todo-main-column" className="flex min-w-0 flex-1 flex-col gap-8 lg:self-stretch">
          <main className="flex min-w-0 flex-1 flex-col gap-4">
            {/* A load or save error comes first, and cannot be closed since it stays until that succeeds */}
            {error ? (
              <NoticeBar notice={{ kind: 'error', text: error }} />
            ) : (
              notice && <NoticeBar notice={notice} onClose={() => setNotice(null)} />
            )}

            <ViewHeading
              priority={selectedPriority}
              selection={selection}
              folders={folders}
              activeFolder={activeFolder}
              onEditFolder={(folder) => setFolderDialog({ mode: 'edit', folder })}
            />

            {isTrash ? (
              <TrashList
                todos={trash}
                folders={folders}
                now={new Date()}
                onRestore={(todo) => void handleRestore([todo.id], todo.title)}
                onDeleteForever={handleDeleteForever}
                onEmpty={handleEmptyTrash}
              />
            ) : (
              <>
                <section
                  aria-label={t('TODO を追加')}
                  className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                >
                  <TodoForm
                    submitLabel={t('追加')}
                    collapsible
                    tagSuggestions={tags}
                    folders={folders}
                    defaultFolderId={activeFolder?.id ?? null}
                    onSubmit={addTodo}
                  />
                </section>

                <TodoToolbar
                  filters={{ ...filters, sort }}
                  onChange={(next) => {
                    setFilters(next);
                    setSort(next.sort);
                  }}
                  tags={tags}
                />

                {/* It switches how the list is shown, so it sits right above the list, away from the add form */}
                <StatusTabs
                  value={filters.status}
                  counts={counts}
                  onChange={(status) => setFilters((current) => ({ ...current, status }))}
                />

                {isLoading ? (
                  <p className="p-8 text-center text-sm text-slate-500" role="status">
                    {t('読み込み中…')}
                  </p>
                ) : (
                  <TodoList
                    todos={visibleTodos}
                    folders={folders}
                    folderSelection={selection ?? 'all'}
                    today={today}
                    tagSuggestions={tags}
                    emptyMessage={emptyMessage}
                    onReorder={
                      sort === 'custom'
                        ? (id, targetId, position) =>
                            void reorderTodo(
                              id,
                              targetId,
                              position,
                              visibleTodos.map((todo) => todo.id),
                            )
                        : undefined
                    }
                    onTitleChange={changeTitle}
                    onMemoChange={changeMemo}
                    onPriorityChange={changePriority}
                    onDueDateChange={changeDueDate}
                    onStatusChange={handleStatusChange}
                    onEdit={editTodo}
                    onRemove={handleRemove}
                    onRemoveTag={removeTag}
                    onTagClick={(tag) => setFilters((current) => ({ ...current, tag }))}
                  />
                )}

                {doneCount > 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className={secondaryButtonClass}
                      onClick={() => void handleRemoveCompleted()}
                    >
                      {t('完了済みをゴミ箱に移動 ({0})', [doneCount])}
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
          <footer className="text-xs text-slate-500 dark:text-slate-400">
            <p>
              {t(
                'データはこのブラウザの中 (IndexedDB) にだけ保存され、サーバーには送信されません。',
              )}{' '}
              {t(
                'ブラウザのデータを削除すると TODO も消えるため、定期的にエクスポートしてバックアップしてください。',
              )}
            </p>
            <p className="mt-4 border-t border-slate-200 pt-4 text-center dark:border-slate-800">
              © {new Date().getFullYear()} wasabee.dev. All Rights Reserved.
            </p>
          </footer>
        </div>
      </div>

      {folderDialog && (
        <FolderDialog
          folders={folders}
          folder={folderDialog.mode === 'edit' ? folderDialog.folder : undefined}
          defaultParentId={folderDialog.mode === 'create' ? folderDialog.parentId : null}
          onSubmit={handleFolderSubmit}
          onCancel={cancelFolderDialog}
        />
      )}

      {pendingImport && (
        <ImportDialog
          fileName={pendingImport.fileName}
          todoCount={pendingImport.todos.length}
          folderCount={pendingImport.folders.length}
          skipped={pendingImport.skipped}
          currentTodoCount={allTodos.length}
          currentFolderCount={folders.length}
          onConfirm={handleImportConfirm}
          onCancel={cancelImport}
        />
      )}

      {confirmation && <ConfirmDialog {...confirmation} onClose={closeConfirmation} />}
    </div>
  );
}
