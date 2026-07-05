import { Router } from "express";
import { getStoreById, getStores } from "../db.js";
import { osmDirectionsUrl } from "../services/openStreetMap.js";
import { getHungryPandaDeepLink } from "../services/hungryPanda.js";

export const storesRouter = Router();

storesRouter.get("/", (req, res) => {
  const { cuisine, city, q, lat, lng, radius } = req.query;
  const stores = getStores({
    cuisine: cuisine as string | undefined,
    city: city as string | undefined,
    query: q as string | undefined,
    lat: lat ? parseFloat(lat as string) : undefined,
    lng: lng ? parseFloat(lng as string) : undefined,
    radiusKm: radius ? parseFloat(radius as string) : undefined,
  });

  const fromLat = lat ? parseFloat(lat as string) : undefined;
  const fromLng = lng ? parseFloat(lng as string) : undefined;

  res.json(
    stores.map((store) => ({
      ...store,
      directionsUrl: osmDirectionsUrl(store, fromLat, fromLng),
      hungryPandaUrl: getHungryPandaDeepLink(store),
    })),
  );
});

storesRouter.get("/:id", (req, res) => {
  const store = getStoreById(req.params.id);
  if (!store) {
    res.status(404).json({ error: "Store not found" });
    return;
  }
  res.json({
    ...store,
    directionsUrl: osmDirectionsUrl(store),
    hungryPandaUrl: getHungryPandaDeepLink(store),
  });
});