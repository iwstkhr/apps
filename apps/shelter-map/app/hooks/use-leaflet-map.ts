import { useCallback, useEffect, useRef, useState } from 'react';
import { bindModifierScrollWheelZoom, L, openAttributionPrefixInNewTab } from '~/lib/leaflet';
import { INITIAL_ZOOM, MAP_CENTER } from '~/lib/map/constants';
import {
  DEFAULT_TILE_LAYER,
  TILE_LAYER_ZOOM_OPTIONS,
  TILE_LAYERS,
  type TileLayerKey,
  tileLayerKeys,
} from '~/types/tile-layer';

function createTileLayers(): Record<TileLayerKey, L.TileLayer> {
  return Object.fromEntries(
    tileLayerKeys.map((key) => {
      const { url, attribution } = TILE_LAYERS[key];
      // Fetch with CORS so the service worker can cache tiles without opaque responses (OSM and GSI allow any origin)
      return [
        key,
        L.tileLayer(url, { ...TILE_LAYER_ZOOM_OPTIONS, attribution, crossOrigin: 'anonymous' }),
      ];
    }),
  ) as Record<TileLayerKey, L.TileLayer>;
}

export function useLeafletMap(mapContainerRef: React.RefObject<HTMLDivElement | null>) {
  const [map, setMap] = useState<L.Map | null>(null);
  const tileLayersRef = useRef<Record<TileLayerKey, L.TileLayer> | null>(null);
  const activeTileLayerRef = useRef<TileLayerKey>(DEFAULT_TILE_LAYER);

  const changeTileLayer = useCallback(
    (tileLayer: TileLayerKey) => {
      const tileLayers = tileLayersRef.current;
      if (!map || !tileLayers || activeTileLayerRef.current === tileLayer) {
        return;
      }

      tileLayers[activeTileLayerRef.current].remove();
      map.addLayer(tileLayers[tileLayer]);
      activeTileLayerRef.current = tileLayer;
    },
    [map],
  );

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) {
      return;
    }

    const newMap = L.map(container, { preferCanvas: true }).setView(MAP_CENTER, INITIAL_ZOOM);
    setMap(newMap);
    const unbindModifierScrollWheelZoom = bindModifierScrollWheelZoom(newMap);
    openAttributionPrefixInNewTab(newMap);

    const tileLayers = createTileLayers();
    tileLayersRef.current = tileLayers;
    newMap.addLayer(tileLayers[DEFAULT_TILE_LAYER]);

    const resizeObserver = new ResizeObserver(() => {
      newMap.invalidateSize();
    });
    resizeObserver.observe(container);

    return () => {
      setMap(null);
      resizeObserver.disconnect();
      unbindModifierScrollWheelZoom();
      newMap.remove();
      tileLayersRef.current = null;
      activeTileLayerRef.current = DEFAULT_TILE_LAYER;
    };
  }, [mapContainerRef]);

  return { map, changeTileLayer };
}
