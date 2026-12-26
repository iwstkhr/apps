import { useVirtualizer } from '@tanstack/react-virtual';
import { useEffect, useRef } from 'react';
import { ShelterCardCells, ShelterTableCells } from '~/components/table/shelter-row-cells';
import { SHELTER_TABLE_GRID_TEMPLATE } from '~/components/table/shelter-table-layout';
import { cn } from '~/lib/cn';
import type { Shelter } from '~/types/shelter';

export type ShelterRowLayout = 'table' | 'card';

const ROW_ESTIMATE_HEIGHTS: Record<ShelterRowLayout, number> = { table: 56, card: 84 };
const ROW_CLASS =
  'group absolute left-0 top-0 w-full cursor-pointer border-t border-slate-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600';
const ROW_BACKGROUND_CLASS = 'odd:bg-white even:bg-slate-50 hover:bg-blue-50';

export function ShelterTableRows({
  shelters,
  scrollContainerRef,
  selectedShelterId = null,
  onSelect,
  layout = 'table',
  stickyHeaderHeight = 0,
  visible = true,
}: {
  shelters: Shelter[];
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  selectedShelterId?: Shelter['id'] | null;
  onSelect?: (shelter: Shelter) => void;
  layout?: ShelterRowLayout;
  /** Height of the sticky header above the rows inside the same scroll container. */
  stickyHeaderHeight?: number;
  /** False while the list is hidden (the map tab on phones); it scrolls once shown again. */
  visible?: boolean;
}) {
  const rowVirtualizer = useVirtualizer({
    count: shelters.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => ROW_ESTIMATE_HEIGHTS[layout],
    overscan: 10,
    // The rows start below the sticky header, which also covers the top of the viewport.
    // Without both, scrolling to a row lands it under the header or past the bottom edge.
    scrollMargin: stickyHeaderHeight,
    scrollPaddingStart: stickyHeaderHeight,
  });

  // Scroll only when the selection changes, not whenever the list changes while the map moves.
  const sheltersRef = useRef(shelters);
  sheltersRef.current = shelters;
  useEffect(() => {
    if (!selectedShelterId || !visible) {
      return;
    }
    const index = sheltersRef.current.findIndex((shelter) => shelter.id === selectedShelterId);
    if (index >= 0) {
      rowVirtualizer.scrollToIndex(index, { align: 'auto' });
    }
  }, [selectedShelterId, visible, rowVirtualizer]);

  return (
    <div
      role="rowgroup"
      style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}
    >
      {rowVirtualizer.getVirtualItems().map((virtualRow) => {
        const shelter = shelters[virtualRow.index];
        if (!shelter) {
          return null;
        }

        const selected = shelter.id === selectedShelterId;

        return (
          <div
            key={shelter.id}
            data-index={virtualRow.index}
            ref={rowVirtualizer.measureElement}
            className={cn(
              ROW_CLASS,
              layout === 'table' ? 'grid' : 'px-3 py-2.5',
              selected ? 'bg-blue-100' : ROW_BACKGROUND_CLASS,
            )}
            style={{
              gridTemplateColumns: layout === 'table' ? SHELTER_TABLE_GRID_TEMPLATE : undefined,
              transform: `translateY(${virtualRow.start - stickyHeaderHeight}px)`,
            }}
            role="row"
            tabIndex={0}
            aria-current={selected || undefined}
            title="地図で表示"
            onClick={() => onSelect?.(shelter)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect?.(shelter);
              }
            }}
          >
            {layout === 'table' ? (
              <ShelterTableCells shelter={shelter} selected={selected} />
            ) : (
              <ShelterCardCells shelter={shelter} />
            )}
          </div>
        );
      })}
    </div>
  );
}
