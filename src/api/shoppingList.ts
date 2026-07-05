import { apiFetch } from "./client";
import type { ShoppingListItem } from "@/types";

export function fetchShoppingList(): Promise<ShoppingListItem[]> {
  return apiFetch<ShoppingListItem[]>("/shopping-list");
}

export function addListItem(item: {
  name: string;
  quantity?: number;
  unit?: string;
}): Promise<ShoppingListItem> {
  return apiFetch<ShoppingListItem>("/shopping-list", {
    method: "POST",
    body: JSON.stringify(item),
  });
}

export function uploadShoppingList(
  file: File,
): Promise<{ count: number; items: ShoppingListItem[] }> {
  const form = new FormData();
  form.append("file", file);
  return fetch("/api/shopping-list/upload", { method: "POST", body: form }).then(async (res) => {
    if (!res.ok) throw new Error((await res.json()).error || "Upload failed");
    return res.json();
  });
}

export function uploadShoppingListText(
  text: string,
): Promise<{ count: number; items: ShoppingListItem[] }> {
  return fetch("/api/shopping-list/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  }).then(async (res) => {
    if (!res.ok) throw new Error((await res.json()).error || "Upload failed");
    return res.json();
  });
}

export function clearShoppingList(): Promise<{ cleared: boolean }> {
  return apiFetch("/shopping-list", { method: "DELETE" });
}