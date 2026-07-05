import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchProducts } from "@/api/products";
import { fetchStores } from "@/api/stores";
import { useCartStore } from "@/stores/cartStore";
import type { CuisineType } from "@/types";
import { CUISINE_LABELS } from "@/types";

export function ProductsPage() {
  const [storeId, setStoreId] = useState("");
  const [cuisine, setCuisine] = useState<CuisineType | "">("");
  const [query, setQuery] = useState("");
  const addItem = useCartStore((s) => s.addItem);

  const { data: stores = [] } = useQuery({
    queryKey: ["stores"],
    queryFn: () => fetchStores(),
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products", storeId, cuisine, query],
    queryFn: () =>
      fetchProducts({
        storeId: storeId || undefined,
        cuisine: cuisine || undefined,
        q: query || undefined,
      }),
  });

  return (
    <div className="products-page">
      <h1>Products</h1>
      <div className="filters">
        <input
          type="search"
          placeholder="Search products…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={storeId} onChange={(e) => setStoreId(e.target.value)}>
          <option value="">All stores</option>
          {stores.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select value={cuisine} onChange={(e) => setCuisine(e.target.value as CuisineType | "")}>
          <option value="">All cuisines</option>
          {(Object.keys(CUISINE_LABELS) as CuisineType[]).map((c) => (
            <option key={c} value={c}>
              {CUISINE_LABELS[c]}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p>Loading products…</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <article key={p.id} className="product-card">
              <h3>{p.name}</h3>
              <p className="native-name">{p.nameNative}</p>
              <p className="product-meta">
                {p.category} · {CUISINE_LABELS[p.cuisine]}
              </p>
              <p className="product-price">
                ${p.price.toFixed(2)} / {p.unit}
              </p>
              <button onClick={() => addItem(p)}>Add to cart</button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}