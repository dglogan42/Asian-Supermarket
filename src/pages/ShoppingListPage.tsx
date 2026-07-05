import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import {
  addListItem,
  clearShoppingList,
  fetchShoppingList,
  uploadShoppingList,
  uploadShoppingListText,
} from "@/api/shoppingList";
import { fetchProducts } from "@/api/products";
import { useCartStore } from "@/stores/cartStore";

export function ShoppingListPage() {
  const [newItem, setNewItem] = useState("");
  const [pasteText, setPasteText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const addToCart = useCartStore((s) => s.addItem);

  const { data: list = [], isLoading } = useQuery({
    queryKey: ["shopping-list"],
    queryFn: fetchShoppingList,
  });

  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchProducts(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["shopping-list"] });

  const addMutation = useMutation({
    mutationFn: (name: string) => addListItem({ name }),
    onSuccess: () => {
      setNewItem("");
      invalidate();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadShoppingList(file),
    onSuccess: invalidate,
  });

  const pasteMutation = useMutation({
    mutationFn: (text: string) => uploadShoppingListText(text),
    onSuccess: () => {
      setPasteText("");
      invalidate();
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearShoppingList,
    onSuccess: invalidate,
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
    e.target.value = "";
  };

  const findProduct = (itemName: string) =>
    products.find(
      (p) =>
        p.name.toLowerCase().includes(itemName.toLowerCase()) ||
        itemName.toLowerCase().includes(p.name.toLowerCase().split(" ")[0]),
    );

  return (
    <div className="shopping-list-page">
      <h1>Shopping List</h1>
      <p className="subtitle">
        Upload a CSV or text file, or paste your list. Supports multilingual item names.
      </p>

      <div className="upload-section">
        <div className="upload-card">
          <h3>📁 Upload File</h3>
          <p>CSV or TXT — one item per line. Format: <code>name, quantity, unit</code></p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt,.text"
            onChange={handleFileUpload}
            hidden
          />
          <button onClick={() => fileRef.current?.click()} disabled={uploadMutation.isPending}>
            {uploadMutation.isPending ? "Uploading…" : "Choose file"}
          </button>
          {uploadMutation.isError && (
            <p className="error">{(uploadMutation.error as Error).message}</p>
          )}
        </div>

        <div className="upload-card">
          <h3>📋 Paste List</h3>
          <textarea
            placeholder={"kimchi\n2x jasmine rice\n3 kg basmati rice, 3, bag"}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={5}
          />
          <button
            onClick={() => pasteMutation.mutate(pasteText)}
            disabled={!pasteText.trim() || pasteMutation.isPending}
          >
            Import
          </button>
        </div>
      </div>

      <form
        className="add-item-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (newItem.trim()) addMutation.mutate(newItem.trim());
        }}
      >
        <input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add item (e.g. 叉烧, 김치, 味噌)…"
        />
        <button type="submit" disabled={!newItem.trim()}>
          Add
        </button>
        {list.length > 0 && (
          <button
            type="button"
            className="btn-danger"
            onClick={() => clearMutation.mutate()}
          >
            Clear all
          </button>
        )}
      </form>

      {isLoading ? (
        <p>Loading…</p>
      ) : list.length === 0 ? (
        <p className="empty">Your shopping list is empty. Upload or add items above.</p>
      ) : (
        <ul className="shopping-list">
          {list.map((item) => {
            const matched = item.matchedProductId
              ? products.find((p) => p.id === item.matchedProductId)
              : findProduct(item.name);
            return (
              <li key={item.id} className="list-item">
                <div>
                  <strong>
                    {item.quantity > 1 ? `${item.quantity}× ` : ""}
                    {item.name}
                  </strong>
                  {item.unit !== "item" && <span className="unit"> ({item.unit})</span>}
                  {matched && (
                    <p className="match">
                      ✓ Matched: {matched.name} — ${matched.price.toFixed(2)}
                    </p>
                  )}
                  {!matched && <p className="no-match">No product match found</p>}
                </div>
                {matched && (
                  <button onClick={() => addToCart(matched, item.quantity)}>Add to cart</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}