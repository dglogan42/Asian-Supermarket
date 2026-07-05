import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { fetchStores } from "@/api/stores";
import { StoreCard } from "@/components/StoreCard";
import { StoreMap } from "@/components/StoreMap";
import { VoiceSearchBar } from "@/components/VoiceSearchBar";
import { useGeolocation } from "@/hooks/useGeolocation";
import type { CuisineType, VoiceParseResult } from "@/types";
import { CUISINE_LABELS } from "@/types";

const DEFAULT_CENTER: [number, number] = [-36.8485, 174.7633];

export function HomePage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cuisine, setCuisine] = useState<CuisineType | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [voiceFilters, setVoiceFilters] = useState<{
    cuisine?: string;
    city?: string;
    q?: string;
  }>({});

  const { position, loading: geoLoading, requestLocation } = useGeolocation();

  const { data: stores = [], isLoading } = useQuery({
    queryKey: ["stores", cuisine, searchQuery, voiceFilters, position],
    queryFn: () =>
      fetchStores({
        cuisine: cuisine || voiceFilters.cuisine,
        city: voiceFilters.city,
        q: searchQuery || voiceFilters.q,
        lat: position?.lat,
        lng: position?.lng,
        radius: position ? 20 : undefined,
      }),
  });

  const handleVoiceResult = useCallback((result: VoiceParseResult) => {
    setVoiceFilters({
      cuisine: result.cuisine ?? undefined,
      city: result.location && result.location !== "__CURRENT_LOCATION__" ? result.location : undefined,
      q: result.product ?? undefined,
    });
    if (result.location === "__CURRENT_LOCATION__") {
      requestLocation();
    }
    if (result.stores.length === 1) {
      setSelectedId(result.stores[0].id);
    }
  }, [requestLocation]);

  const center: [number, number] = position
    ? [position.lat, position.lng]
    : DEFAULT_CENTER;

  return (
    <div className="home-page">
      <section className="hero">
        <h1>Find Asian Supermarkets Near You</h1>
        <p>
          Search in Mandarin, Cantonese, Korean, Japanese, Tagalog, or Hindi.
          Order delivery via Hungry Panda.
        </p>
      </section>

      <div className="search-panel">
        <VoiceSearchBar onResult={handleVoiceResult} />

        <div className="text-search">
          <input
            type="search"
            placeholder="Search by name, suburb, or product…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value as CuisineType | "")}
            aria-label="Filter by cuisine"
          >
            <option value="">All cuisines</option>
            {(Object.keys(CUISINE_LABELS) as CuisineType[]).map((c) => (
              <option key={c} value={c}>
                {CUISINE_LABELS[c]}
              </option>
            ))}
          </select>
          <button onClick={requestLocation} disabled={geoLoading}>
            {geoLoading ? "Locating…" : "📍 Near me"}
          </button>
        </div>
      </div>

      <div className="locator-layout">
        <aside className="store-list">
          <h2>
            {isLoading ? "Loading…" : `${stores.length} store${stores.length !== 1 ? "s" : ""}`}
          </h2>
          {stores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              selected={selectedId === store.id}
              onSelect={() => setSelectedId(store.id)}
            />
          ))}
          {!isLoading && stores.length === 0 && (
            <p className="empty">No stores match your search. Try a different cuisine or location.</p>
          )}
        </aside>

        <div className="map-panel">
          <StoreMap
            stores={stores}
            center={center}
            selectedId={selectedId}
            onSelect={setSelectedId}
            userPosition={position}
          />
        </div>
      </div>
    </div>
  );
}