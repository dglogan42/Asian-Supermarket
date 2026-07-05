import { Router } from "express";
import { getProductById, getProducts } from "../db.js";

export const productsRouter = Router();

productsRouter.get("/", (req, res) => {
  const { storeId, cuisine, category, q } = req.query;
  const products = getProducts({
    storeId: storeId as string | undefined,
    cuisine: cuisine as string | undefined,
    category: category as string | undefined,
    query: q as string | undefined,
  });
  res.json(products);
});

productsRouter.get("/:id", (req, res) => {
  const product = getProductById(req.params.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});