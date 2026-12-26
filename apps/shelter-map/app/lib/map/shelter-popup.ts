import type { Shelter } from '~/types/shelter';
import {
  SHELTER_TYPE_COLORS,
  ShelterTypeJapanese,
  type ShelterTypeKey,
  shelterTypeKeys,
} from '~/types/shelter-type';

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// Leaflet renders string popup content as HTML, so dataset values must be escaped.
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

// Opens directions in Google Maps; the starting point is left to Google Maps itself.
export function getDirectionsUrl(shelter: Shelter): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${shelter.latitude},${shelter.longitude}`;
}

function getTypeContent(shelter: Shelter, key: ShelterTypeKey): string {
  const designated = shelter.type[key];
  const status = designated ? 'ready' : 'not-ready';
  const style = designated ? ` style="--type-color: ${SHELTER_TYPE_COLORS[key]}"` : '';
  const name = escapeHtml(ShelterTypeJapanese[key]);
  return `<span class="app-content-${status} shelter-type-${status}"${style}>${name}</span>`;
}

const DIVIDER = '<hr class="shelter-popup-divider"/>';

export function getPopupContent(shelter: Shelter): string {
  const types = shelterTypeKeys.map((key) => getTypeContent(shelter, key)).join('');

  return [
    `<strong>${escapeHtml(shelter.name)}</strong><br/>${escapeHtml(shelter.address)}`,
    DIVIDER,
    `<div class="shelter-popup-types">${types}</div>`,
    DIVIDER,
    `<a class="shelter-popup-directions" href="${escapeHtml(getDirectionsUrl(shelter))}" target="_blank" rel="noreferrer">経路を開く (Google マップ)</a>`,
    '<p class="shelter-popup-note">最新の指定状況は各市町村の情報をご確認ください。</p>',
  ].join('');
}
