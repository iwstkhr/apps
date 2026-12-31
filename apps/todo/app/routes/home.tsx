import { type CSSProperties, useCallback, useEffect, useMemo, useState } from 'react';
import { ImportDialog } from '~/components/data/import-dialog';
import { FolderDialog } from '~/components/folder/folder-dialog';
import { FolderSidebar } from '~/components/folder/folder-sidebar';
import { AppFooter } from '~/components/layout/app-footer';
import { AppHeader } from '~/components/layout/app-header';
import { ConfirmDialog } from '~/components/layout/confirm-dialog';
import { NoticeBar } from '~/components/layout/notice-bar';
import { SidebarPanel } from '~/components/layout/sidebar-panel';
import { SidebarResizer } from '~/components/layout/sidebar-resizer';
import { StatusTabs } from '~/components/todo/status-tabs';
import { TodoForm } from '~/components/todo/todo-form';
import { TodoList } from '~/components/todo/todo-list';
import { TodoToolbar } from '~/components/todo/todo-toolbar';
import { TrashList } from '~/components/todo/trash-list';
import { ViewHeading } from '~/components/todo/view-heading';
import { useDataActions } from '~/hooks/use-data-actions';
import { useFeedback } from '~/hooks/use-feedback';
import { useFolderActions } from '~/hooks/use-folder-actions';
import { useTodoActions } from '~/hooks/use-todo-actions';
import { useTodoView } from '~/hooks/use-todo-view';
import { useTodos } from '~/hooks/use-todos';
import { SIDEBAR_WIDTH, type SidebarSelection, useViewState } from '~/hooks/use-view-state';
import { APP_DESCRIPTION, applyLanguage, appTitle, t, useLanguage } from '~/lib/i18n';
import { secondaryButtonClass } from '~/lib/styles';
import { DEFAULT_FILTERS, type TodoFilters } from '~/lib/todo-filters';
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

export default function Home() {
  // Re-render the whole page when the language changes (each component renders text in the current language with t())
  const language = useLanguage();
  useEffect(() => applyLanguage(language), [language]);

  const store = useTodos();
  const { todos, trash, allTodos, folders, isLoading, error } = store;
  const viewState = useViewState();
  const { selectedPriority, sidebarWidth, sort } = viewState;
  // The sort order is remembered with the view state, and the other filters are not
  const [unsortedFilters, setFilters] = useState<TodoFilters>(DEFAULT_FILTERS);
  const filters = useMemo(() => ({ ...unsortedFilters, sort }), [unsortedFilters, sort]);
  const view = useTodoView({
    todos,
    folders,
    selectedPriority,
    selectedFolder: viewState.selectedFolder,
    filters,
  });
  const { selection, activeFolder, tags, visibleTodos } = view;

  const [showFolders, setShowFolders] = useState(false);
  const closeMenu = useCallback(() => setShowFolders(false), []);
  const selectFolder = (next: SidebarSelection) => {
    viewState.selectFolder(next);
    closeMenu();
  };

  const feedback = useFeedback();
  const { notice, confirmation } = feedback;
  const todoActions = useTodoActions(store, feedback);
  const folderActions = useFolderActions(store, feedback, {
    expandFolder: viewState.expandFolder,
    selectFolder,
  });
  const folderDialog = folderActions.dialog;
  const dataActions = useDataActions(store, feedback, {
    onCleared: () => viewState.selectFolder('all'),
  });
  const { pendingImport } = dataActions;

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader
        menuOpen={showFolders}
        onOpenMenu={() => setShowFolders(true)}
        onExport={dataActions.exportData}
        onImportFile={dataActions.readImportFile}
        exportDisabled={dataActions.isEmpty}
        onClearAll={dataActions.clearAll}
        onResetApp={dataActions.resetApp}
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
              openCounts={view.openCounts}
              overdueCount={view.overdueCount}
              selectedPriority={selectedPriority}
              priorityCounts={view.priorityCounts}
              onSelectPriority={(priority) => {
                viewState.selectPriority(priority);
                closeMenu();
              }}
              selection={selection}
              onSelect={selectFolder}
              collapsed={viewState.collapsedFolders}
              onToggleCollapsed={viewState.toggleCollapsed}
              onAdd={(parentId) => {
                closeMenu();
                folderActions.openCreateDialog(parentId);
              }}
              onEdit={(folder) => {
                closeMenu();
                folderActions.openEditDialog(folder);
              }}
              onRemove={folderActions.remove}
              onDropTodo={todoActions.moveToFolder}
              onMoveFolder={folderActions.move}
              trashCount={trash.length}
              onDropTodoToTrash={todoActions.remove}
              onEmptyTrash={() => {
                closeMenu();
                todoActions.emptyTrash();
              }}
            />
          </SidebarPanel>
          <SidebarResizer
            width={sidebarWidth}
            min={SIDEBAR_WIDTH.min}
            max={SIDEBAR_WIDTH.max}
            defaultWidth={SIDEBAR_WIDTH.default}
            onChange={viewState.setSidebarWidth}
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
              notice && <NoticeBar notice={notice} onClose={feedback.clearNotice} />
            )}

            <ViewHeading
              priority={selectedPriority}
              selection={selection}
              folders={folders}
              activeFolder={activeFolder}
              onEditFolder={folderActions.openEditDialog}
            />

            {view.isTrash ? (
              <TrashList
                todos={trash}
                folders={folders}
                now={new Date()}
                onRestore={(todo) => void todoActions.restore([todo.id], todo.title)}
                onDeleteForever={todoActions.deleteForever}
                onEmpty={todoActions.emptyTrash}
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
                    onSubmit={store.addTodo}
                  />
                </section>

                <TodoToolbar
                  filters={filters}
                  onChange={(next) => {
                    setFilters(next);
                    viewState.setSort(next.sort);
                  }}
                  tags={tags}
                />

                {/* It switches how the list is shown, so it sits right above the list, away from the add form */}
                <StatusTabs
                  value={filters.status}
                  counts={view.statusCounts}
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
                    today={view.today}
                    tagSuggestions={tags}
                    emptyMessage={view.emptyMessage}
                    onReorder={
                      sort === 'custom'
                        ? (id, targetId, position) =>
                            void store.reorderTodo(
                              id,
                              targetId,
                              position,
                              visibleTodos.map((todo) => todo.id),
                            )
                        : undefined
                    }
                    onTitleChange={store.changeTitle}
                    onMemoChange={store.changeMemo}
                    onPriorityChange={store.changePriority}
                    onDueDateChange={store.changeDueDate}
                    onStatusChange={todoActions.changeStatus}
                    onEdit={store.editTodo}
                    onRemove={todoActions.remove}
                    onRemoveTag={store.removeTag}
                    onTagClick={(tag) => setFilters((current) => ({ ...current, tag }))}
                  />
                )}

                {view.statusCounts.done > 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className={secondaryButtonClass}
                      // As the button's count says, move only the completed tasks in the view being shown
                      onClick={() => void todoActions.removeCompleted(view.viewTodos)}
                    >
                      {t('完了済みをゴミ箱に移動 ({0})', [view.statusCounts.done])}
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
          <AppFooter />
        </div>
      </div>

      {folderDialog && (
        <FolderDialog
          folders={folders}
          folder={folderDialog.mode === 'edit' ? folderDialog.folder : undefined}
          defaultParentId={folderDialog.mode === 'create' ? folderDialog.parentId : null}
          onSubmit={folderActions.submit}
          onCancel={folderActions.closeDialog}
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
          onConfirm={dataActions.confirmImport}
          onCancel={dataActions.cancelImport}
        />
      )}

      {confirmation && <ConfirmDialog {...confirmation} onClose={feedback.closeConfirmation} />}
    </div>
  );
}
