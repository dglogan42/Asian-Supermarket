import { apiFetch } from "./client";
import type { Product } from "@/types";

export function fetchProducts(params?: {
  storeId?: string;
  cuisine?: string;
  q?: string;
}): Promise<Product[]> {
  const search = new URLSearchParams();
  if (params?.storeId) search.set("storeId", params.storeId);
  if (params?.cuisine) search.set("cuisine", params.cuisine);
  if (params?.q) search.set("q", params.q);
  const qs = search.toString();
  return apiFetch<Product[]>(`/products${qs ? `?${qs}` : ""}`);
}