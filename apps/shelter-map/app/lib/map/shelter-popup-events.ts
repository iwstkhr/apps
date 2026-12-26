import type { L } from '~/lib/leaflet';
import { findShelterIdByLayer, type ShelterLayerRegistry } from '~/lib/map/shelter-renderer';
import type { Shelter } from '~/types/shelter';

interface ShelterPopupHandlers {
  onOpen: (shelterId: Shelter['id']) => void;
  onClose: (shelterId: Shelter['id']) => void;
}

/** Reports which shelter's popup opens and closes. Returns a function that stops listening. */
export function bindShelterPopupEvents(
  map: L.Map,
  group: L.FeatureGroup,
  registry: ShelterLayerRegistry,
  { onOpen, onClose }: ShelterPopupHandlers,
): () => void {
  let openPopup: { popup: L.Popup; shelterId: Shelter['id'] } | null = null;

  const handlePopupOpen = (event: L.LeafletEvent) => {
    const { layer, popup } = event as L.PopupEvent & { layer?: L.Layer };
    const shelterId = layer && findShelterIdByLayer(registry, layer);
    if (shelterId) {
      openPopup = { popup, shelterId };
      onOpen(shelterId);
    }
  };
  // Listen on the map: a layer removed while zooming closes its popup after leaving the group.
  const handlePopupClose = (event: L.PopupEvent) => {
    if (openPopup?.popup !== event.popup) {
      return;
    }
    const { shelterId } = openPopup;
    openPopup = null;
    onClose(shelterId);
  };

  group.on('popupopen', handlePopupOpen);
  map.on('popupclose', handlePopupClose);

  return () => {
    group.off('popupopen', handlePopupOpen);
    map.off('popupclose', handlePopupClose);
  };
}
