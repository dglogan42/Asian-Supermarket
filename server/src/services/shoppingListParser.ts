import { getProducts } from "../db.js";
import type { ShoppingListItem } from "../types.js";

export function parseShoppingListText(content: string): Omit<ShoppingListItem, "id">[] {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  const items: Omit<ShoppingListItem, "id">[] = [];
  const products = getProducts();

  for (const line of lines) {
    const parsed = parseLine(line);
    if (!parsed) continue;

    const matched = products.find(
      (p) =>
        p.name.toLowerCase().includes(parsed.name.toLowerCase()) ||
        p.nameNative.includes(parsed.name) ||
        parsed.name.toLowerCase().includes(p.name.toLowerCase().split(" ")[0]),
    );

    items.push({
      name: parsed.name,
      quantity: parsed.quantity,
      unit: parsed.unit,
      matchedProductId: matched?.id ?? null,
      notes: parsed.notes,
    });
  }

  return items;
}

function parseLine(line: string): { name: string; quantity: number; unit: string; notes: string } | null {
  // CSV: name, quantity, unit
  if (line.includes(",")) {
    const parts = line.split(",").map((p) => p.trim());
    if (parts[0]) {
      return {
        name: parts[0],
        quantity: parseFloat(parts[1]) || 1,
        unit: parts[2] || "item",
        notes: parts[3] || "",
      };
    }
  }

  // "2x kimchi" or "3 kg rice"
  const qtyMatch = line.match(/^(\d+(?:\.\d+)?)\s*(?:x|×|\*)\s*(.+)$/i);
  if (qtyMatch) {
    return { name: qtyMatch[2].trim(), quantity: parseFloat(qtyMatch[1]), unit: "item", notes: "" };
  }

  const unitMatch = line.match(/^(\d+(?:\.\d+)?)\s*(kg|g|lb|pack|bag|bottle|jar|bunch)\s+(.+)$/i);
  if (unitMatch) {
    return {
      name: unitMatch[3].trim(),
      quantity: parseFloat(unitMatch[1]),
      unit: unitMatch[2].toLowerCase(),
      notes: "",
    };
  }

  // Plain item name
  if (line.length > 1) {
    return { name: line, quantity: 1, unit: "item", notes: "" };
  }

  return null;
}