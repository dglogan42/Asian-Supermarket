import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import type { Store } from "@/types";
import { CUISINE_COLORS } from "@/types";

import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: iconRetina, iconUrl: icon, shadowUrl: shadow });

function createCuisineIcon(color: string) {
  return L.divIcon({
    className: "store-marker",
    html: `<div style="background:${color};width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

function MapController({
  center,
  selectedStore,
}: {
  center: [number, number];
  selectedStore: Store | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (selectedStore) {
      map.flyTo([selectedStore.lat, selectedStore.lng], 15, { duration: 0.8 });
    } else {
      map.flyTo(center, 12, { duration: 0.8 });
    }
  }, [map, center, selectedStore]);
  return null;
}

interface Props {
  stores: Store[];
  center: [number, number];
  selectedId: string | null;
  onSelect: (id: string) => void;
  userPosition?: { lat: number; lng: number } | null;
}

export function StoreMap({ stores, center, selectedId, onSelect, userPosition }: Props) {
  const selectedStore = stores.find((s) => s.id === selectedId) ?? null;

  return (
    <MapContainer center={center} zoom={12} className="store-map" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <MapController center={center} selectedStore={selectedStore} />

      {userPosition && (
        <Marker
          position={[userPosition.lat, userPosition.lng]}
          icon={L.divIcon({
            className: "user-marker",
            html: '<div class="user-dot"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })}
        >
          <Popup>You are here</Popup>
        </Marker>
      )}

      {stores.map((store) => {
        const color = CUISINE_COLORS[store.cuisines[0]] ?? "#64748b";
        return (
          <Marker
            key={store.id}
            position={[store.lat, store.lng]}
            icon={createCuisineIcon(color)}
            eventHandlers={{ click: () => onSelect(store.id) }}
          >
            <Popup>
              <strong>{store.name}</strong>
              <br />
              <span className="native-name">{store.nameNative}</span>
              <br />
              {store.address}, {store.suburb}
              <br />
              <a href={store.directionsUrl} target="_blank" rel="noreferrer">
                Directions
              </a>
              {store.hungryPandaUrl && (
                <>
                  {" · "}
                  <a href={store.hungryPandaUrl} target="_blank" rel="noreferrer">
                    Hungry Panda
                  </a>
                </>
              )}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}