import { useCallback, useEffect, useRef, useState } from 'react';
import { DATASET_ATTRIBUTION } from '~/lib/dataset';
import { L } from '~/lib/leaflet';
import { SHELTER_FOCUS_MIN_ZOOM } from '~/lib/map/constants';
import { getMapFlyOptions } from '~/lib/map/fly-options';
import { bindShelterPopupEvents } from '~/lib/map/shelter-popup-events';
import { createShelterLayerRegistry, syncShelterLayers } from '~/lib/map/shelter-renderer';
import { filterSheltersWithinMap } from '~/lib/map/viewport-filter';
import type { Shelter } from '~/types/shelter';
import type { ShelterTypeKey } from '~/types/shelter-type';

/** Draws the shelters inside the viewport and keeps the selection in step with their popups. */
export function useShelterLayers(
  mapRef: React.RefObject<L.Map | null>,
  mapReady: boolean,
  displayedShelters: Shelter[],
  selectedTypes: readonly ShelterTypeKey[],
) {
  // A feature group so popup events from each shelter layer bubble up to one listener. Its
  // attribution credits the dataset in the map's attribution control while it is on the map.
  const [shelterLayers] = useState(() => ({
    group: L.featureGroup([], { attribution: DATASET_ATTRIBUTION }),
    registry: createShelterLayerRegistry(),
  }));
  const [visibleShelters, setVisibleShelters] = useState<Shelter[]>([]);
  const [selectedShelterId, setSelectedShelterId] = useState<Shelter['id'] | null>(null);
  // The shelter whose popup opens once the map finishes moving to it.
  const pendingFocusIdRef = useRef<Shelter['id'] | null>(null);
  // The shelter whose popup is open. Its layer is kept even when the popup's auto-pan moves the
  // shelter itself out of view, because removing the layer would close the popup.
  const openPopupShelterIdRef = useRef<Shelter['id'] | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) {
      return;
    }

    const { group, registry } = shelterLayers;
    group.addTo(map);
    const unbindPopupEvents = bindShelterPopupEvents(map, group, registry, {
      onOpen: (shelterId) => {
        openPopupShelterIdRef.current = shelterId;
        setSelectedShelterId(shelterId);
      },
      onClose: (shelterId) => {
        openPopupShelterIdRef.current = null;
        setSelectedShelterId((current) => (current === shelterId ? null : current));
      },
    });

    return () => {
      unbindPopupEvents();
      group.remove();
    };
  }, [mapReady, mapRef, shelterLayers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) {
      return;
    }

    const { group, registry } = shelterLayers;
    const updateVisibleShelters = () => {
      // A hidden map (the list tab on phones) has no size; keep the last viewport instead.
      const size = map.getSize();
      if (size.x === 0 || size.y === 0) {
        return;
      }

      const visible = filterSheltersWithinMap(map, displayedShelters);
      setVisibleShelters(visible);

      const openPopupShelterId = openPopupShelterIdRef.current;
      const openPopupShelter =
        openPopupShelterId && !visible.some((shelter) => shelter.id === openPopupShelterId)
          ? displayedShelters.find((shelter) => shelter.id === openPopupShelterId)
          : undefined;
      syncShelterLayers(
        group,
        registry,
        openPopupShelter ? [...visible, openPopupShelter] : visible,
        map.getZoom(),
        selectedTypes,
      );

      const pendingFocusId = pendingFocusIdRef.current;
      if (pendingFocusId) {
        pendingFocusIdRef.current = null;
        registry.get(pendingFocusId)?.layer.openPopup();
      }
    };

    updateVisibleShelters();
    map.on('zoomlevelschange', updateVisibleShelters);
    map.on('moveend', updateVisibleShelters);

    return () => {
      map.off('zoomlevelschange', updateVisibleShelters);
      map.off('moveend', updateVisibleShelters);
    };
  }, [displayedShelters, selectedTypes, mapReady, mapRef, shelterLayers]);

  const focusShelter = useCallback(
    (shelter: Shelter) => {
      const map = mapRef.current;
      if (!map) {
        return;
      }

      // The map may have just been shown; measure it before the pending focus is set,
      // because a size change fires moveend.
      map.invalidateSize();
      pendingFocusIdRef.current = shelter.id;
      setSelectedShelterId(shelter.id);
      map.flyTo(
        [shelter.latitude, shelter.longitude],
        Math.max(map.getZoom(), SHELTER_FOCUS_MIN_ZOOM),
        getMapFlyOptions(),
      );
    },
    [mapRef],
  );

  return { visibleShelters, selectedShelterId, focusShelter };
}
