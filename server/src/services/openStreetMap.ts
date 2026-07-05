import type { Store } from "../types.js";

export function osmTileUrl(): string {
  return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
}

export function osmAttribution(): string {
  return '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
}

export function osmDirectionsUrl(store: Store, fromLat?: number, fromLng?: number): string {
  const dest = `${store.lat},${store.lng}`;
  if (fromLat != null && fromLng != null) {
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fromLat}%2C${fromLng}%3B${store.lat}%2C${store.lng}`;
  }
  return `https://www.openstreetmap.org/?mlat=${store.lat}&mlon=${store.lng}#map=16/${store.lat}/${store.lng}`;
}

export function nominatimSearchUrl(query: string): string {
  return `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`;
}