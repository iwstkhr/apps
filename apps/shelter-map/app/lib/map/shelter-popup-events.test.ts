// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { L } from '~/lib/leaflet';
import { bindShelterPopupEvents } from '~/lib/map/shelter-popup-events';
import { createShelterLayerRegistry } from '~/lib/map/shelter-renderer';

describe('bindShelterPopupEvents', () => {
  const onOpen = vi.fn();
  const onClose = vi.fn();
  let map: L.Map;
  let group: L.FeatureGroup;
  let layer: L.Marker;
  let unbind: () => void;

  beforeEach(() => {
    onOpen.mockReset();
    onClose.mockReset();
    map = L.map(document.createElement('div')).setView([35.4, 139.6], 8);
    group = L.featureGroup().addTo(map);
    layer = L.marker([35.4, 139.6]).bindPopup('避難所', { autoPan: false }).addTo(group);
    const registry = createShelterLayerRegistry();
    registry.set('yokohama', { kind: 'marker', style: 'default', layer });
    unbind = bindShelterPopupEvents(map, group, registry, { onOpen, onClose });
  });

  afterEach(() => {
    map.remove();
  });

  it('reports the shelter whose popup opens and closes', () => {
    layer.openPopup();
    expect(onOpen).toHaveBeenCalledExactlyOnceWith('yokohama');
    expect(onClose).not.toHaveBeenCalled();

    layer.closePopup();
    expect(onClose).toHaveBeenCalledExactlyOnceWith('yokohama');
  });

  it('reports the close when the layer is removed from the group', () => {
    layer.openPopup();

    group.removeLayer(layer);

    expect(onClose).toHaveBeenCalledExactlyOnceWith('yokohama');
  });

  it('ignores popups that do not belong to a shelter', () => {
    const popup = L.popup({ autoPan: false }).setLatLng([35.4, 139.6]).setContent('other');

    popup.openOn(map);
    map.closePopup(popup);

    expect(onOpen).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('stops reporting once unbound', () => {
    unbind();

    layer.openPopup();
    layer.closePopup();

    expect(onOpen).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
