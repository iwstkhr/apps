// @vitest-environment happy-dom

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CurrentLocationControl } from '~/components/map/current-location-control';
import { L } from '~/lib/leaflet';

describe('CurrentLocationControl', () => {
  let mapElement: HTMLDivElement;
  let map: L.Map;

  beforeEach(() => {
    mapElement = document.createElement('div');
    document.body.append(mapElement);
    map = L.map(mapElement).setView([35.4, 139.6], 8);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    map.remove();
    mapElement.remove();
  });

  it('shows the button inside the map once the map exists', () => {
    const { rerender } = render(<CurrentLocationControl map={null} />);
    expect(screen.queryByRole('button', { name: '現在地を表示' })).not.toBeInTheDocument();

    rerender(<CurrentLocationControl map={map} />);
    expect(mapElement).toContainElement(screen.getByRole('button', { name: '現在地を表示' }));
  });

  it('shows an alert when locating fails, and dismisses it', () => {
    vi.stubGlobal('navigator', {});
    render(<CurrentLocationControl map={map} />);

    fireEvent.click(screen.getByRole('button', { name: '現在地を表示' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'このブラウザは位置情報に対応していません。',
    );

    fireEvent.click(screen.getByRole('button', { name: '閉じる' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
