import { useMemo } from 'react';
import { useLeafletMap } from '~/hooks/use-leaflet-map';
import { useShelterData } from '~/hooks/use-shelter-data';
import { useShelterLayers } from '~/hooks/use-shelter-layers';
import { filterShelters, type ShelterFilters } from '~/types/shelter-filters';

export function useShelterMap(
  mapContainerRef: React.RefObject<HTMLDivElement | null>,
  filters: ShelterFilters,
) {
  const { map, changeTileLayer } = useLeafletMap(mapContainerRef);
  const { shelters, isLoading, loadError } = useShelterData();
  const displayedShelters = useMemo(() => filterShelters(shelters, filters), [shelters, filters]);
  const shelterLayers = useShelterLayers(map, displayedShelters, filters.types);

  return {
    map,
    changeTileLayer,
    displayedShelters,
    ...shelterLayers,
    isLoading,
    loadError,
  };
}
