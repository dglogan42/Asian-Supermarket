import { apiFetch } from "./client";
import type { Store } from "@/types";

export function fetchStores(params?: {
  cuisine?: string;
  city?: string;
  q?: string;
  lat?: number;
  lng?: number;
  radius?: number;
}): Promise<Store[]> {
  const search = new URLSearchParams();
  if (params?.cuisine) search.set("cuisine", params.cuisine);
  if (params?.city) search.set("city", params.city);
  if (params?.q) search.set("q", params.q);
  if (params?.lat != null) search.set("lat", String(params.lat));
  if (params?.lng != null) search.set("lng", String(params.lng));
  if (params?.radius != null) search.set("radius", String(params.radius));
  const qs = search.toString();
  return apiFetch<Store[]>(`/stores${qs ? `?${qs}` : ""}`);
}

export function fetchStore(id: string): Promise<Store> {
  return apiFetch<Store>(`/stores/${id}`);
}