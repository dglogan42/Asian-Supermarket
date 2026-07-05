import { apiFetch } from "./client";
import type { DeliveryProvider, Order } from "@/types";

export function fetchOrders(): Promise<Order[]> {
  return apiFetch<Order[]>("/orders");
}

export function fetchOrder(id: string): Promise<Order> {
  return apiFetch<Order>(`/orders/${id}`);
}

export function createOrder(data: {
  storeId: string;
  items: Array<{ productId: string; quantity: number }>;
  deliveryProvider: DeliveryProvider;
  deliveryAddress: string;
  customerName: string;
  customerPhone: string;
}): Promise<Order> {
  return apiFetch<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function advanceOrder(id: string): Promise<Order> {
  return apiFetch<Order>(`/orders/${id}/advance`, { method: "POST" });
}