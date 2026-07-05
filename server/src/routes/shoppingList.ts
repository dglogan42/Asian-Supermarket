import { Router } from "express";
import multer from "multer";
import {
  addShoppingListItem,
  bulkAddShoppingList,
  clearShoppingList,
  getProducts,
  getShoppingList,
} from "../db.js";
import { parseShoppingListText } from "../services/shoppingListParser.js";

export const shoppingListRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

shoppingListRouter.get("/", (_req, res) => {
  res.json(getShoppingList());
});

shoppingListRouter.post("/", (req, res) => {
  const { name, quantity, unit, notes } = req.body as {
    name?: string;
    quantity?: number;
    unit?: string;
    notes?: string;
  };
  if (!name?.trim()) {
    res.status(400).json({ error: "name is required" });
    return;
  }
  const item = addShoppingListItem({
    name: name.trim(),
    quantity: quantity ?? 1,
    unit: unit ?? "item",
    matchedProductId: null,
    notes: notes ?? "",
  });
  res.status(201).json(item);
});

shoppingListRouter.post("/upload", upload.single("file"), (req, res) => {
  let content = "";

  if (req.file) {
    content = req.file.buffer.toString("utf-8");
  } else if (typeof req.body?.text === "string") {
    content = req.body.text;
  } else {
    res.status(400).json({ error: "Provide a file or text content" });
    return;
  }

  const items = parseShoppingListText(content);
  if (items.length === 0) {
    res.status(400).json({ error: "No valid items found in upload" });
    return;
  }

  const added = bulkAddShoppingList(items);
  res.status(201).json({ count: added.length, items: added });
});

shoppingListRouter.post("/match", (_req, res) => {
  const list = getShoppingList();
  const products = getProducts();
  const matched = list.map((item) => {
    const product = products.find(
      (p) =>
        p.name.toLowerCase().includes(item.name.toLowerCase()) ||
        item.name.toLowerCase().includes(p.name.toLowerCase().split(" ")[0]),
    );
    return { ...item, matchedProduct: product ?? null };
  });
  res.json(matched);
});

shoppingListRouter.delete("/", (_req, res) => {
  clearShoppingList();
  res.json({ cleared: true });
});