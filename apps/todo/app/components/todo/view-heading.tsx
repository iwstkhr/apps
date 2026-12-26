import { FaExclamationCircle, FaFlag, FaFolder, FaPen, FaTrash } from 'react-icons/fa';
import type { SidebarSelection } from '~/hooks/use-view-state';
import { cn } from '~/lib/cn';
import { formatFolderPath } from '~/lib/folder-tree';
import { t } from '~/lib/i18n';
import { iconButtonClass } from '~/lib/styles';
import type { Folder } from '~/types/folder';
import { PRIORITY_LABELS, type Priority } from '~/types/todo';

interface ViewHeadingProps {
  /** When set, the priority view is shown and selection is not used */
  priority: Priority | null;
  selection: SidebarSelection;
  folders: Folder[];
  /** The folder being viewed. undefined in the other views */
  activeFolder: Folder | undefined;
  onEditFolder: (folder: Folder) => void;
}

/** The heading above the list: the icon and name of the view, and the edit button for a folder */
export function ViewHeading({
  priority,
  selection,
  folders,
  activeFolder,
  onEditFolder,
}: ViewHeadingProps) {
  return (
    <div className="flex min-w-0 items-center gap-1">
      <h2 className="flex min-w-0 items-center gap-2 text-lg font-bold">
        <ViewIcon priority={priority} selection={selection} activeFolder={activeFolder} />
        <span className="truncate">{viewLabel(priority, selection, folders)}</span>
      </h2>
      {/* Allow editing the folder being viewed in place (the same dialog as the folder pane's edit button) */}
      {activeFolder && (
        <button
          type="button"
          className={cn(iconButtonClass, 'shrink-0')}
          onClick={() => onEditFolder(activeFolder)}
          aria-label={t('フォルダ「{0}」を編集', [activeFolder.name])}
          title={t('名前・色・場所を変更')}
        >
          <FaPen className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function viewLabel(
  priority: Priority | null,
  selection: SidebarSelection,
  folders: Folder[],
): string {
  if (priority !== null) return t('優先度: {0}', [t(PRIORITY_LABELS[priority])]);
  if (selection === null) return t('期限切れ');
  if (selection === 'all') return t('すべて');
  if (selection === 'unfiled') return t('未分類');
  if (selection === 'trash') return t('ゴミ箱');
  return formatFolderPath(folders, selection);
}

function ViewIcon({
  priority,
  selection,
  activeFolder,
}: Pick<ViewHeadingProps, 'priority' | 'selection' | 'activeFolder'>) {
  if (priority !== null) return <FaFlag className="shrink-0" aria-hidden="true" />;
  if (selection === null) {
    return (
      <FaExclamationCircle className="shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
    );
  }
  if (selection === 'trash') {
    return <FaTrash className="shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />;
  }
  if (activeFolder) {
    return (
      <FaFolder className="shrink-0" style={{ color: activeFolder.color }} aria-hidden="true" />
    );
  }
  return null;
}
