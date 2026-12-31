import {
  FaChevronDown,
  FaChevronRight,
  FaFolder,
  FaFolderOpen,
  FaFolderPlus,
  FaPen,
  FaTrash,
} from 'react-icons/fa';
import { SidebarAction, SidebarActions, SidebarCount } from '~/components/folder/sidebar-parts';
import { rowButtonClass, sidebarRowClass } from '~/components/folder/sidebar-styles';
import type { RowDragProps, RowDropProps } from '~/hooks/use-folder-drop';
import { cn } from '~/lib/cn';
import type { FolderTreeEntry } from '~/lib/folder-tree';
import { t } from '~/lib/i18n';
import type { Folder } from '~/types/folder';

export interface FolderItemActions {
  onToggleCollapsed: (id: string) => void;
  /** Create a folder inside the given one (null means the top level) */
  onAdd: (parentId: string | null) => void;
  onEdit: (folder: Folder) => void;
  onRemove: (folder: Folder) => void;
}

interface FolderItemProps extends FolderTreeEntry, FolderItemActions, RowDropProps, RowDragProps {
  count: number | undefined;
  isSelected: boolean;
  isCollapsed: boolean;
  onSelect: () => void;
}

export function FolderItem({
  folder,
  depth,
  hasChildren,
  count,
  isSelected,
  isCollapsed,
  onSelect,
  onToggleCollapsed,
  onAdd,
  onEdit,
  onRemove,
  dropPosition,
  dropHandlers,
  isDragging,
  dragHandlers,
}: FolderItemProps) {
  const FolderIcon = isSelected ? FaFolderOpen : FaFolder;
  const ChevronIcon = isCollapsed ? FaChevronRight : FaChevronDown;

  return (
    <li
      className={cn(sidebarRowClass(isSelected, dropPosition), isDragging && 'opacity-50')}
      style={{ paddingLeft: `${depth * 0.875}rem` }}
      // The row rather than the button is draggable, since Firefox does not start drags from buttons
      draggable
      {...dragHandlers}
      {...dropHandlers}
    >
      {hasChildren ? (
        <button
          type="button"
          className="shrink-0 rounded p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
          onClick={() => onToggleCollapsed(folder.id)}
          aria-expanded={!isCollapsed}
          aria-label={t(isCollapsed ? 'フォルダ「{0}」を開く' : 'フォルダ「{0}」を閉じる', [
            folder.name,
          ])}
        >
          <ChevronIcon className="h-3 w-3" aria-hidden="true" />
        </button>
      ) : (
        <span className="w-5 shrink-0" />
      )}
      <button
        type="button"
        className={cn(rowButtonClass, 'pr-1')}
        onClick={onSelect}
        aria-current={isSelected ? 'true' : undefined}
      >
        <FolderIcon className="shrink-0" style={{ color: folder.color }} aria-hidden="true" />
        <span className="truncate">{folder.name}</span>
        <SidebarCount value={count} />
      </button>
      <SidebarActions>
        <SidebarAction
          Icon={FaFolderPlus}
          label={t('フォルダ「{0}」の中にフォルダを追加', [folder.name])}
          title={t('この中にフォルダを追加')}
          onClick={() => onAdd(folder.id)}
        />
        <SidebarAction
          Icon={FaPen}
          label={t('フォルダ「{0}」を編集', [folder.name])}
          title={t('名前・色・場所を変更')}
          onClick={() => onEdit(folder)}
        />
        <SidebarAction
          Icon={FaTrash}
          label={t('フォルダ「{0}」を削除', [folder.name])}
          title={t('削除')}
          danger
          onClick={() => onRemove(folder)}
        />
      </SidebarActions>
    </li>
  );
}
