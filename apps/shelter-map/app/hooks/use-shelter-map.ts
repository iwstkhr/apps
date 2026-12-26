import { useMemo } from 'react';
import { useCurrentLocation } from '~/hooks/use-current-location';
import { useLeafletMap } from '~/hooks/use-leaflet-map';
import { useShelterData } from '~/hooks/use-shelter-data';
import { useShelterLayers } from '~/hooks/use-shelter-layers';
import { filterShelters, type ShelterFilters } from '~/types/shelter-filters';

export function useShelterMap(
  mapContainerRef: React.RefObject<HTMLDivElement | null>,
  filters: ShelterFilters,
) {
  const { mapRef, mapReady, changeTileLayer } = useLeafletMap(mapContainerRef);
  const { shelters, isLoading, loadError } = useShelterData();
  const currentLocation = useCurrentLocation(mapRef, mapReady);
  const displayedShelters = useMemo(() => filterShelters(shelters, filters), [shelters, filters]);
  const shelterLayers = useShelterLayers(mapRef, mapReady, displayedShelters, filters.types);

  return {
    displayedShelters,
    ...shelterLayers,
    isLoading,
    loadError,
    changeTileLayer,
    ...currentLocation,
    mapRef,
    mapReady,
  };
}
