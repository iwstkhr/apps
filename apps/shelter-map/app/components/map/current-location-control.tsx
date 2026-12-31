import { createPortal } from 'react-dom';
import { CurrentLocationButton } from '~/components/map/current-location-button';
import { MapAlert } from '~/components/map/map-alert';
import { useCurrentLocation } from '~/hooks/use-current-location';
import { useMapControlContainer } from '~/hooks/use-map-control-container';
import type { L } from '~/lib/leaflet';

/** The button that flies the map to the current location, and the alert shown when that fails. */
export function CurrentLocationControl({ map }: { map: L.Map | null }) {
  const { locate, isLocating, locationError, dismissLocationError } = useCurrentLocation(map);
  // A Leaflet control, so the button stacks above the attribution even when it wraps on phones.
  const buttonContainer = useMapControlContainer(map, 'bottomright');

  return (
    <>
      {buttonContainer &&
        createPortal(
          <CurrentLocationButton isLocating={isLocating} onClick={locate} />,
          buttonContainer,
        )}
      {locationError && <MapAlert message={locationError} onDismiss={dismissLocationError} />}
    </>
  );
}
