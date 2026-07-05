import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types";

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  storeId: string | null;
  items: CartItem[];
  addItem: (product: Product, qty?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  setStore: (storeId: string) => void;
  total: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      storeId: null,
      items: [],
      addItem: (product, qty = 1) => {
        const { items, storeId } = get();
        if (storeId && storeId !== product.storeId) {
          set({ storeId: product.storeId, items: [{ product, quantity: qty }] });
          return;
        }
        const existing = items.find((i) => i.product.id === product.id);
        if (existing) {
          set({
            storeId: product.storeId,
            items: items.map((i) =>
              i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i,
            ),
          });
        } else {
          set({ storeId: product.storeId, items: [...items, { product, quantity: qty }] });
        }
      },
      removeItem: (productId) =>
        set((s) => ({ items: s.items.filter((i) => i.product.id !== productId) })),
      updateQuantity: (productId, qty) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.product.id === productId ? { ...i, quantity: Math.max(1, qty) } : i,
          ),
        })),
      clearCart: () => set({ storeId: null, items: [] }),
      setStore: (storeId) => set({ storeId }),
      total: () => get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    }),
    { name: "asian-market-cart" },
  ),
);