import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getDb } from "./db.js";
import { hungryPandaRouter } from "./routes/hungryPanda.js";
import { ordersRouter } from "./routes/orders.js";
import { productsRouter } from "./routes/products.js";
import { shoppingListRouter } from "./routes/shoppingList.js";
import { storesRouter } from "./routes/stores.js";
import { voiceRouter } from "./routes/voice.js";
import { osmAttribution, osmTileUrl } from "./services/openStreetMap.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || "3002", 10);

getDb();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "asian-supermarket-locator" });
});

app.get("/api/maps/config", (_req, res) => {
  res.json({
    provider: "openstreetmap",
    tileUrl: osmTileUrl(),
    attribution: osmAttribution(),
    maxZoom: 19,
  });
});

app.use("/api/stores", storesRouter);
app.use("/api/products", productsRouter);
app.use("/api/voice", voiceRouter);
app.use("/api/shopping-list", shoppingListRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/hungry-panda", hungryPandaRouter);

const distPath = path.join(__dirname, "../../dist");
app.use(express.static(distPath));
app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Asian Market Finder API running on http://localhost:${PORT}`);
});