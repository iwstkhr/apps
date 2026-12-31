// @vitest-environment happy-dom

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MapTable } from '~/components/table/map-table';
import { createShelter } from '~/test/fixtures';

const shelters = [
  createShelter({ id: 'yokohama', name: '横浜避難所' }),
  createShelter({ id: 'kawasaki', name: '川崎避難所', address: '神奈川県川崎市' }),
];

function renderTable(props: Partial<React.ComponentProps<typeof MapTable>> = {}) {
  render(
    <div className="flex h-[32rem] flex-col">
      <MapTable
        shelters={shelters}
        totalCount={shelters.length}
        withinMapOnly={false}
        onWithinMapOnlyChange={vi.fn()}
        selectedShelterId={null}
        onSelect={vi.fn()}
        visible
        {...props}
      />
    </div>,
  );
}

describe('MapTable', () => {
  it('shows the displayed shelter count without the dataset source', () => {
    renderTable();

    expect(screen.getByText('2 件')).toBeInTheDocument();
    expect(screen.queryByText(/該当/)).not.toBeInTheDocument();
    // The source is credited in the map's attribution instead
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('also shows the total count while the list is limited to the map viewport', () => {
    renderTable({ shelters: shelters.slice(0, 1), withinMapOnly: true });

    expect(screen.getByText('1 件')).toBeInTheDocument();
    expect(screen.getByText('/ 該当 2 件')).toBeInTheDocument();
  });

  it('reports changes to the viewport limit', () => {
    const onWithinMapOnlyChange = vi.fn();
    renderTable({ onWithinMapOnlyChange });

    fireEvent.click(screen.getByRole('checkbox', { name: '地図の表示範囲のみ' }));
    expect(onWithinMapOnlyChange).toHaveBeenCalledWith(true);
  });
});
