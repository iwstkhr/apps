import { useMemo } from 'react';
import { FaExclamationCircle, FaFolderPlus, FaInbox, FaLayerGroup, FaTrash } from 'react-icons/fa';
import { MdDeleteForever } from 'react-icons/md';
import { FixedItem } from '~/components/folder/fixed-item';
import { FolderItem, type FolderItemActions } from '~/components/folder/folder-item';
import { PriorityItem } from '~/components/folder/priority-item';
import { SidebarAction, SidebarActions } from '~/components/folder/sidebar-parts';
import { sidebarActionClass } from '~/components/folder/sidebar-styles';
import { type FolderDropActions, useFolderDrop } from '~/hooks/use-folder-drop';
import type { SidebarSelection } from '~/hooks/use-view-state';
import { type FolderSelection, flattenFolderTree } from '~/lib/folder-tree';
import { t } from '~/lib/i18n';
import type { Folder } from '~/types/folder';
import { PRIORITIES, type Priority } from '~/types/todo';

interface FolderSidebarProps extends FolderItemActions, FolderDropActions {
  folders: Folder[];
  /** Number of incomplete todos (including descendants) */
  openCounts: Map<FolderSelection, number>;
  overdueCount: number;
  selectedPriority: Priority | null;
  priorityCounts: Record<Priority, number>;
  onSelectPriority: (priority: Priority) => void;
  selection: SidebarSelection;
  onSelect: (selection: SidebarSelection) => void;
  collapsed: ReadonlySet<string>;
  /** Number of items in the trash */
  trashCount: number;
  /** Empty the trash (asks for confirmation) */
  onEmptyTrash: () => void;
}

export function FolderSidebar({
  folders,
  openCounts,
  overdueCount,
  selectedPriority,
  priorityCounts,
  onSelectPriority,
  selection,
  onSelect,
  collapsed,
  onToggleCollapsed,
  onAdd,
  onEdit,
  onRemove,
  onDropTodo,
  onMoveFolder,
  trashCount,
  onDropTodoToTrash,
  onEmptyTrash,
}: FolderSidebarProps) {
  const entries = useMemo(() => flattenFolderTree(folders, collapsed), [folders, collapsed]);
  const { getDropProps, getDragProps } = useFolderDrop({
    folders,
    collapsed,
    onToggleCollapsed,
    onDropTodo,
    onDropTodoToTrash,
    onMoveFolder,
  });

  const selectionProps = (value: SidebarSelection) => ({
    isSelected: selectedPriority === null && selection === value,
    onSelect: () => onSelect(value),
  });

  return (
    <nav aria-label={t('フォルダ')} className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t('フォルダ')}
        </span>
        <button
          type="button"
          className={sidebarActionClass}
          onClick={() => onAdd(null)}
          aria-label={t('新しいフォルダ')}
          title={t('新しいフォルダ')}
        >
          <FaFolderPlus aria-hidden="true" />
        </button>
      </div>

      <ul className="flex flex-col gap-0.5">
        <FixedItem
          label={t('すべて')}
          Icon={FaLayerGroup}
          count={openCounts.get('all')}
          {...selectionProps('all')}
        />
        <FixedItem
          label={t('未分類')}
          Icon={FaInbox}
          count={openCounts.get('unfiled')}
          {...selectionProps('unfiled')}
          {...getDropProps('unfiled')}
        />
        <FixedItem
          label={t('期限切れ')}
          Icon={FaExclamationCircle}
          iconClassName="text-red-600 dark:text-red-400"
          count={overdueCount}
          {...selectionProps(null)}
        />
      </ul>
      <section aria-label={t('優先度')} className="flex flex-col gap-1">
        <h3 className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t('優先度')}
        </h3>
        <ul className="flex flex-col gap-0.5">
          {PRIORITIES.map((priority) => (
            <PriorityItem
              key={priority}
              priority={priority}
              count={priorityCounts[priority]}
              isSelected={selectedPriority === priority}
              onSelect={() => onSelectPriority(priority)}
            />
          ))}
        </ul>
      </section>
      <ul className="flex flex-col gap-0.5 border-t border-slate-200 pt-2 dark:border-slate-800">
        {entries.map((entry) => {
          const { id } = entry.folder;
          return (
            <FolderItem
              key={id}
              {...entry}
              count={openCounts.get(id)}
              isCollapsed={collapsed.has(id)}
              {...selectionProps(id)}
              onToggleCollapsed={onToggleCollapsed}
              onAdd={onAdd}
              onEdit={onEdit}
              onRemove={onRemove}
              {...getDropProps(id)}
              {...getDragProps(entry.folder)}
            />
          );
        })}
      </ul>
      {entries.length === 0 && (
        <p className="px-2 text-xs text-slate-500 dark:text-slate-400">
          {t('フォルダはまだありません。')}
        </p>
      )}

      {/* The trash sits separately below the folder list. Dropping a task on it also moves the task to the trash */}
      <ul className="flex flex-col gap-0.5 border-t border-slate-200 pt-2 dark:border-slate-800">
        <FixedItem
          label={t('ゴミ箱')}
          Icon={FaTrash}
          count={trashCount}
          indented={false}
          {...selectionProps('trash')}
          {...getDropProps('trash')}
        >
          {/* Lets the trash be emptied without opening it */}
          {trashCount > 0 && (
            <SidebarActions>
              <SidebarAction
                Icon={MdDeleteForever}
                iconClassName="h-3.5 w-3.5"
                label={t('ゴミ箱を空にする')}
                title={t('ゴミ箱を空にする')}
                danger
                onClick={onEmptyTrash}
              />
            </SidebarActions>
          )}
        </FixedItem>
      </ul>
    </nav>
  );
}
