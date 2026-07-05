import type { Order, Store } from "../types.js";

const DRIVERS = [
  { name: "Wei Zhang", phone: "+64 21 555 0101", vehicle: "Scooter · HP-NZ-2847" },
  { name: "Min-jun Park", phone: "+64 21 555 0202", vehicle: "E-bike · HP-NZ-3912" },
  { name: "Yuki Tanaka", phone: "+64 21 555 0303", vehicle: "Car · HP-NZ-1056" },
  { name: "Maria Santos", phone: "+64 21 555 0404", vehicle: "Scooter · HP-NZ-4421" },
  { name: "Raj Patel", phone: "+64 21 555 0505", vehicle: "E-bike · HP-NZ-7783" },
];

export function isHungryPandaConfigured(): boolean {
  return Boolean(process.env.HUNGRY_PANDA_API_KEY);
}

export function getHungryPandaStatus() {
  return {
    configured: isHungryPandaConfigured(),
    partnerId: process.env.HUNGRY_PANDA_PARTNER_ID || "demo-partner",
    deliveryAvailable: true,
    supportedCities: ["Auckland", "Wellington", "Christchurch"],
    deepLinkBase: "https://www.hungrypanda.co.nz/shop",
  };
}

export function createHungryPandaOrder(
  order: Order,
  store: Store,
): Pick<Order, "hungryPandaOrderId" | "trackingUrl" | "driverName" | "driverPhone" | "driverVehicle" | "estimatedDelivery" | "status"> {
  const hpOrderId = `HP-${Date.now().toString(36).toUpperCase()}`;
  const driver = DRIVERS[Math.floor(Math.random() * DRIVERS.length)];
  const eta = new Date(Date.now() + 35 * 60 * 1000);

  const trackingUrl = store.hungryPandaId
    ? `https://www.hungrypanda.co.nz/order/track/${hpOrderId}?store=${store.hungryPandaId}`
    : `https://www.hungrypanda.co.nz/order/track/${hpOrderId}`;

  return {
    hungryPandaOrderId: hpOrderId,
    trackingUrl,
    driverName: driver.name,
    driverPhone: driver.phone,
    driverVehicle: driver.vehicle,
    estimatedDelivery: eta.toISOString(),
    status: "driver_assigned",
  };
}

export function getHungryPandaDeepLink(store: Store): string {
  if (store.hungryPandaId) {
    return `https://www.hungrypanda.co.nz/shop/${store.hungryPandaId}`;
  }
  return `https://www.hungrypanda.co.nz/search?q=${encodeURIComponent(store.name)}`;
}

export function simulateDeliveryProgress(order: Order): Order["status"] {
  const progression: Order["status"][] = [
    "confirmed",
    "preparing",
    "ready",
    "driver_assigned",
    "picked_up",
    "delivering",
    "delivered",
  ];
  const currentIdx = progression.indexOf(order.status);
  if (currentIdx < 0 || currentIdx >= progression.length - 1) return order.status;
  return progression[currentIdx + 1];
}