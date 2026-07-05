import { Router } from "express";
import {
  createOrder,
  getOrderById,
  getOrders,
  getProductById,
  getStoreById,
  updateOrder,
} from "../db.js";
import {
  createHungryPandaOrder,
  simulateDeliveryProgress,
} from "../services/hungryPanda.js";
import type { DeliveryProvider, Order, OrderItem } from "../types.js";

export const ordersRouter = Router();

ordersRouter.get("/", (_req, res) => {
  res.json(getOrders());
});

ordersRouter.get("/:id", (req, res) => {
  const order = getOrderById(req.params.id);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(order);
});

ordersRouter.post("/", (req, res) => {
  const {
    storeId,
    items,
    deliveryProvider,
    deliveryAddress,
    customerName,
    customerPhone,
  } = req.body as {
    storeId?: string;
    items?: Array<{ productId: string; quantity: number }>;
    deliveryProvider?: DeliveryProvider;
    deliveryAddress?: string;
    customerName?: string;
    customerPhone?: string;
  };

  if (!storeId || !items?.length || !customerName || !customerPhone) {
    res.status(400).json({ error: "storeId, items, customerName, and customerPhone are required" });
    return;
  }

  const store = getStoreById(storeId);
  if (!store) {
    res.status(404).json({ error: "Store not found" });
    return;
  }

  const orderItems: OrderItem[] = [];
  let subtotal = 0;

  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product) continue;
    orderItems.push({
      productId: product.id,
      name: product.name,
      quantity: item.quantity,
      unitPrice: product.price,
    });
    subtotal += product.price * item.quantity;
  }

  if (orderItems.length === 0) {
    res.status(400).json({ error: "No valid products in order" });
    return;
  }

  const provider: DeliveryProvider = deliveryProvider ?? "hungry-panda";
  const deliveryFee = provider === "pickup" ? 0 : 5.99;
  const now = new Date().toISOString();
  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

  let order: Order = {
    id: orderId,
    storeId: store.id,
    storeName: store.name,
    items: orderItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: "confirmed",
    deliveryProvider: provider,
    deliveryAddress: deliveryAddress ?? "Pickup at store",
    customerName,
    customerPhone,
    driverName: null,
    driverPhone: null,
    driverVehicle: null,
    hungryPandaOrderId: null,
    trackingUrl: null,
    estimatedDelivery: null,
    createdAt: now,
    updatedAt: now,
  };

  if (provider === "hungry-panda") {
    const hp = createHungryPandaOrder(order, store);
    order = { ...order, ...hp };
  }

  createOrder(order);
  res.status(201).json(order);
});

ordersRouter.post("/:id/advance", (req, res) => {
  const order = getOrderById(req.params.id);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  const nextStatus = simulateDeliveryProgress(order);
  const updated = updateOrder(order.id, { status: nextStatus });
  res.json(updated);
});