import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getDb, seedProducts, seedStores } from "./db.js";
import { SEED_PRODUCTS } from "./seed/products.js";
import { SEED_STORES } from "./seed/stores.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

getDb();
seedStores(SEED_STORES);
seedProducts(SEED_PRODUCTS);
console.log(`Seeded ${SEED_STORES.length} stores and ${SEED_PRODUCTS.length} products.`);