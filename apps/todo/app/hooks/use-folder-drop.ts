import { type DragEvent, useEffect, useMemo, useState } from 'react';
import { type FolderDropPosition, getSubtreeIds } from '~/lib/folder-tree';
import {
  getDraggedFolder,
  getDraggedTodo,
  isDraggingFolder,
  isDraggingTodo,
  setDraggedFolder,
} from '~/lib/todo-drag';
import type { Folder } from '~/types/folder';

/** Drop target for a todo or folder. */
type DropTarget = 'unfiled' | 'trash' | string;

// Hovering over a collapsed folder for this long expands it so tasks can be dropped on its subfolders
const EXPAND_ON_HOVER_MS = 700;
// When dragging a folder, the top and bottom parts of a row (as a share of its height) place it before or after that row.
// The middle puts it inside
const EDGE_DROP_RATIO = 0.25;

export interface FolderDropActions {
  /** A task was dropped on a folder (null means 未分類) */
  onDropTodo: (todoId: string, folderId: string | null) => void;
  /** A task was dropped on the trash */
  onDropTodoToTrash: (todoId: string) => void;
  /** A folder was dropped next to or into another folder (null targetId means the top level, via 未分類) */
  onMoveFolder: (folderId: string, targetId: string | null, position: FolderDropPosition) => void;
}

interface UseFolderDropOptions extends FolderDropActions {
  folders: readonly Folder[];
  collapsed: ReadonlySet<string>;
  onToggleCollapsed: (id: string) => void;
}

/** Dropping tasks and folders on the rows of the folder pane, and dragging the folders themselves. */
export function useFolderDrop({
  folders,
  collapsed,
  onToggleCollapsed,
  onDropTodo,
  onDropTodoToTrash,
  onMoveFolder,
}: UseFolderDropOptions) {
  const [dropTarget, setDropTarget] = useState<{
    target: DropTarget;
    position: FolderDropPosition;
  } | null>(null);
  // The folder being dragged. Its id cannot be read from DataTransfer during dragover, and the drag starts in this pane
  const [draggingFolderId, setDraggingFolderId] = useState<string | null>(null);
  // A folder cannot go into itself or its descendants
  const blockedIds = useMemo(
    () => (draggingFolderId === null ? null : getSubtreeIds(folders, draggingFolderId)),
    [folders, draggingFolderId],
  );

  const expandTarget = dropTarget?.position === 'inside' ? dropTarget.target : null;
  useEffect(() => {
    if (expandTarget === null || !collapsed.has(expandTarget)) return;
    const timer = setTimeout(() => onToggleCollapsed(expandTarget), EXPAND_ON_HOVER_MS);
    return () => clearTimeout(timer);
  }, [expandTarget, collapsed, onToggleCollapsed]);

  /** Where the dragged item would go on the target row, or null if it cannot be dropped there. */
  const getDropPosition = (event: DragEvent, target: DropTarget): FolderDropPosition | null => {
    if (isDraggingTodo(event.dataTransfer)) return 'inside';
    if (!isDraggingFolder(event.dataTransfer) || blockedIds === null) return null;
    // 未分類 moves the folder to the top level. A folder cannot be put in the trash
    if (target === 'unfiled') return 'inside';
    if (target === 'trash' || blockedIds.has(target)) return null;
    const rect = event.currentTarget.getBoundingClientRect();
    const offset = event.clientY - rect.top;
    if (offset < rect.height * EDGE_DROP_RATIO) return 'before';
    if (offset > rect.height * (1 - EDGE_DROP_RATIO)) return 'after';
    return 'inside';
  };

  const endFolderDrag = () => {
    setDraggingFolderId(null);
    setDropTarget(null);
  };

  /** The position and handlers for a row that accepts dropped tasks and folders. */
  const getDropProps = (target: DropTarget) => ({
    /** Where the item dragged over the row would go. null while nothing is over it */
    dropPosition: dropTarget?.target === target ? dropTarget.position : null,
    dropHandlers: {
      onDragOver: (event: DragEvent) => {
        const position = getDropPosition(event, target);
        if (position === null) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        if (dropTarget?.target !== target || dropTarget.position !== position)
          setDropTarget({ target, position });
      },
      onDragLeave: (event: DragEvent) => {
        // Moving onto an element inside the row does not count as leaving
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setDropTarget((current) => (current?.target === target ? null : current));
      },
      onDrop: (event: DragEvent) => {
        const position = getDropPosition(event, target);
        const todoId = getDraggedTodo(event.dataTransfer);
        const folderId = getDraggedFolder(event.dataTransfer);
        endFolderDrag();
        if (position === null || (!todoId && !folderId)) return;
        event.preventDefault();
        if (todoId) {
          if (target === 'trash') onDropTodoToTrash(todoId);
          else onDropTodo(todoId, target === 'unfiled' ? null : target);
        } else if (folderId) {
          onMoveFolder(folderId, target === 'unfiled' ? null : target, position);
        }
      },
    },
  });

  /** The state and handlers for a folder row that can be dragged. */
  const getDragProps = (folder: Folder) => ({
    isDragging: draggingFolderId === folder.id,
    dragHandlers: {
      onDragStart: (event: DragEvent) => {
        setDraggingFolderId(folder.id);
        setDraggedFolder(event.dataTransfer, folder.id, folder.name);
      },
      onDragEnd: endFolderDrag,
    },
  });

  return { getDropProps, getDragProps };
}

type FolderDrop = ReturnType<typeof useFolderDrop>;
export type RowDropProps = ReturnType<FolderDrop['getDropProps']>;
export type RowDragProps = ReturnType<FolderDrop['getDragProps']>;
