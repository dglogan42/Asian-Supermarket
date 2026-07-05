import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import type { Order, Product, ShoppingListItem, Store } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "../data/market.db");

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_native TEXT NOT NULL,
      address TEXT NOT NULL,
      suburb TEXT NOT NULL,
      city TEXT NOT NULL,
      postcode TEXT NOT NULL,
      phone TEXT NOT NULL,
      hours TEXT NOT NULL,
      cuisines TEXT NOT NULL,
      features TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      hungry_panda_id TEXT,
      rating REAL NOT NULL DEFAULT 4.5
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL REFERENCES stores(id),
      name TEXT NOT NULL,
      name_native TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      unit TEXT NOT NULL,
      cuisine TEXT NOT NULL,
      in_stock INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS shopping_list (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 1,
      unit TEXT NOT NULL DEFAULT 'item',
      matched_product_id TEXT,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      store_name TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal REAL NOT NULL,
      delivery_fee REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      delivery_provider TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      driver_name TEXT,
      driver_phone TEXT,
      driver_vehicle TEXT,
      hungry_panda_order_id TEXT,
      tracking_url TEXT,
      estimated_delivery TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function rowToStore(row: Record<string, unknown>): Store {
  return {
    id: row.id as string,
    name: row.name as string,
    nameNative: row.name_native as string,
    address: row.address as string,
    suburb: row.suburb as string,
    city: row.city as string,
    postcode: row.postcode as string,
    phone: row.phone as string,
    hours: row.hours as string,
    cuisines: parseJson(row.cuisines as string, []),
    features: parseJson(row.features as string, []),
    lat: row.lat as number,
    lng: row.lng as number,
    hungryPandaId: (row.hungry_panda_id as string) || null,
    rating: row.rating as number,
  };
}

function rowToProduct(row: Record<string, unknown>): Product {
  return {
    id: row.id as string,
    storeId: row.store_id as string,
    name: row.name as string,
    nameNative: row.name_native as string,
    category: row.category as string,
    price: row.price as number,
    unit: row.unit as string,
    cuisine: row.cuisine as Product["cuisine"],
    inStock: Boolean(row.in_stock),
  };
}

function rowToOrder(row: Record<string, unknown>): Order {
  return {
    id: row.id as string,
    storeId: row.store_id as string,
    storeName: row.store_name as string,
    items: parseJson(row.items as string, []),
    subtotal: row.subtotal as number,
    deliveryFee: row.delivery_fee as number,
    total: row.total as number,
    status: row.status as Order["status"],
    deliveryProvider: row.delivery_provider as Order["deliveryProvider"],
    deliveryAddress: row.delivery_address as string,
    customerName: row.customer_name as string,
    customerPhone: row.customer_phone as string,
    driverName: (row.driver_name as string) || null,
    driverPhone: (row.driver_phone as string) || null,
    driverVehicle: (row.driver_vehicle as string) || null,
    hungryPandaOrderId: (row.hungry_panda_order_id as string) || null,
    trackingUrl: (row.tracking_url as string) || null,
    estimatedDelivery: (row.estimated_delivery as string) || null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export function getStores(filters?: {
  cuisine?: string;
  city?: string;
  query?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}): Store[] {
  let stores = getDb()
    .prepare("SELECT * FROM stores ORDER BY rating DESC")
    .all()
    .map((row) => rowToStore(row as Record<string, unknown>));

  if (filters?.cuisine) {
    stores = stores.filter((s) => s.cuisines.includes(filters.cuisine as Store["cuisines"][number]));
  }
  if (filters?.city) {
    const city = filters.city.toLowerCase();
    stores = stores.filter(
      (s) => s.city.toLowerCase().includes(city) || s.suburb.toLowerCase().includes(city),
    );
  }
  if (filters?.query) {
    const q = filters.query.toLowerCase();
    stores = stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.nameNative.includes(filters.query!) ||
        s.suburb.toLowerCase().includes(q) ||
        s.features.some((f) => f.toLowerCase().includes(q)),
    );
  }
  if (filters?.lat != null && filters?.lng != null) {
    const radius = filters.radiusKm ?? 15;
    stores = stores
      .map((s) => ({ store: s, dist: haversineKm(filters.lat!, filters.lng!, s.lat, s.lng) }))
      .filter(({ dist }) => dist <= radius)
      .sort((a, b) => a.dist - b.dist)
      .map(({ store }) => store);
  }

  return stores;
}

export function getStoreById(id: string): Store | null {
  const row = getDb().prepare("SELECT * FROM stores WHERE id = ?").get(id);
  return row ? rowToStore(row as Record<string, unknown>) : null;
}

export function getProducts(filters?: {
  storeId?: string;
  cuisine?: string;
  category?: string;
  query?: string;
}): Product[] {
  let sql = "SELECT * FROM products WHERE in_stock = 1";
  const params: string[] = [];

  if (filters?.storeId) {
    sql += " AND store_id = ?";
    params.push(filters.storeId);
  }
  if (filters?.cuisine) {
    sql += " AND cuisine = ?";
    params.push(filters.cuisine);
  }
  if (filters?.category) {
    sql += " AND category = ?";
    params.push(filters.category);
  }

  let products = getDb()
    .prepare(sql)
    .all(...params)
    .map((row) => rowToProduct(row as Record<string, unknown>));

  if (filters?.query) {
    const q = filters.query.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.nameNative.includes(filters.query!) ||
        p.category.toLowerCase().includes(q),
    );
  }

  return products;
}

export function getProductById(id: string): Product | null {
  const row = getDb().prepare("SELECT * FROM products WHERE id = ?").get(id);
  return row ? rowToProduct(row as Record<string, unknown>) : null;
}

export function getShoppingList(): ShoppingListItem[] {
  return getDb()
    .prepare("SELECT * FROM shopping_list ORDER BY name")
    .all()
    .map((row) => {
      const r = row as Record<string, unknown>;
      return {
        id: r.id as string,
        name: r.name as string,
        quantity: r.quantity as number,
        unit: r.unit as string,
        matchedProductId: (r.matched_product_id as string) || null,
        notes: r.notes as string,
      };
    });
}

export function addShoppingListItem(item: Omit<ShoppingListItem, "id">): ShoppingListItem {
  const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  getDb()
    .prepare(
      "INSERT INTO shopping_list (id, name, quantity, unit, matched_product_id, notes) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(id, item.name, item.quantity, item.unit, item.matchedProductId, item.notes);
  return { id, ...item };
}

export function clearShoppingList() {
  getDb().prepare("DELETE FROM shopping_list").run();
}

export function bulkAddShoppingList(items: Omit<ShoppingListItem, "id">[]) {
  const insert = getDb().prepare(
    "INSERT INTO shopping_list (id, name, quantity, unit, matched_product_id, notes) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const added: ShoppingListItem[] = [];
  const tx = getDb().transaction(() => {
    for (const item of items) {
      const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      insert.run(id, item.name, item.quantity, item.unit, item.matchedProductId, item.notes);
      added.push({ id, ...item });
    }
  });
  tx();
  return added;
}

export function createOrder(order: Order): Order {
  getDb()
    .prepare(
      `INSERT INTO orders (id, store_id, store_name, items, subtotal, delivery_fee, total, status,
        delivery_provider, delivery_address, customer_name, customer_phone, driver_name, driver_phone,
        driver_vehicle, hungry_panda_order_id, tracking_url, estimated_delivery, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      order.id,
      order.storeId,
      order.storeName,
      JSON.stringify(order.items),
      order.subtotal,
      order.deliveryFee,
      order.total,
      order.status,
      order.deliveryProvider,
      order.deliveryAddress,
      order.customerName,
      order.customerPhone,
      order.driverName,
      order.driverPhone,
      order.driverVehicle,
      order.hungryPandaOrderId,
      order.trackingUrl,
      order.estimatedDelivery,
      order.createdAt,
      order.updatedAt,
    );
  return order;
}

export function getOrderById(id: string): Order | null {
  const row = getDb().prepare("SELECT * FROM orders WHERE id = ?").get(id);
  return row ? rowToOrder(row as Record<string, unknown>) : null;
}

export function getOrders(): Order[] {
  return getDb()
    .prepare("SELECT * FROM orders ORDER BY created_at DESC")
    .all()
    .map((row) => rowToOrder(row as Record<string, unknown>));
}

export function updateOrder(id: string, updates: Partial<Order>): Order | null {
  const existing = getOrderById(id);
  if (!existing) return null;

  const merged = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  getDb()
    .prepare(
      `UPDATE orders SET status = ?, driver_name = ?, driver_phone = ?, driver_vehicle = ?,
        hungry_panda_order_id = ?, tracking_url = ?, estimated_delivery = ?, updated_at = ?
       WHERE id = ?`,
    )
    .run(
      merged.status,
      merged.driverName,
      merged.driverPhone,
      merged.driverVehicle,
      merged.hungryPandaOrderId,
      merged.trackingUrl,
      merged.estimatedDelivery,
      merged.updatedAt,
      id,
    );
  return merged;
}

export function seedStores(stores: Store[]) {
  const insert = getDb().prepare(
    `INSERT OR REPLACE INTO stores (id, name, name_native, address, suburb, city, postcode, phone,
      hours, cuisines, features, lat, lng, hungry_panda_id, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const tx = getDb().transaction(() => {
    for (const s of stores) {
      insert.run(
        s.id,
        s.name,
        s.nameNative,
        s.address,
        s.suburb,
        s.city,
        s.postcode,
        s.phone,
        s.hours,
        JSON.stringify(s.cuisines),
        JSON.stringify(s.features),
        s.lat,
        s.lng,
        s.hungryPandaId,
        s.rating,
      );
    }
  });
  tx();
}

export function seedProducts(products: Product[]) {
  const insert = getDb().prepare(
    `INSERT OR REPLACE INTO products (id, store_id, name, name_native, category, price, unit, cuisine, in_stock)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const tx = getDb().transaction(() => {
    for (const p of products) {
      insert.run(
        p.id,
        p.storeId,
        p.name,
        p.nameNative,
        p.category,
        p.price,
        p.unit,
        p.cuisine,
        p.inStock ? 1 : 0,
      );
    }
  });
  tx();
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}