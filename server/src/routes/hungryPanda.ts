import { Router } from "express";
import { getStoreById } from "../db.js";
import { getHungryPandaDeepLink, getHungryPandaStatus } from "../services/hungryPanda.js";

export const hungryPandaRouter = Router();

hungryPandaRouter.get("/status", (_req, res) => {
  res.json(getHungryPandaStatus());
});

hungryPandaRouter.get("/stores/:id", (req, res) => {
  const store = getStoreById(req.params.id);
  if (!store) {
    res.status(404).json({ error: "Store not found" });
    return;
  }
  res.json({
    storeId: store.id,
    storeName: store.name,
    hungryPandaId: store.hungryPandaId,
    deepLink: getHungryPandaDeepLink(store),
    deliveryAvailable: Boolean(store.hungryPandaId),
    estimatedDeliveryMinutes: 30,
    deliveryFee: 5.99,
  });
});