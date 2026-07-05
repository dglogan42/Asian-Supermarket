export type CuisineType =
  | "chinese"
  | "korean"
  | "japanese"
  | "filipino"
  | "indian"
  | "vietnamese"
  | "thai"
  | "pan-asian";

export type VoiceLanguage =
  | "mandarin"
  | "cantonese"
  | "korean"
  | "japanese"
  | "tagalog"
  | "hindi";

export interface Store {
  id: string;
  name: string;
  nameNative: string;
  address: string;
  suburb: string;
  city: string;
  postcode: string;
  phone: string;
  hours: string;
  cuisines: CuisineType[];
  features: string[];
  lat: number;
  lng: number;
  hungryPandaId: string | null;
  rating: number;
  directionsUrl?: string;
  hungryPandaUrl?: string;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  nameNative: string;
  category: string;
  price: number;
  unit: string;
  cuisine: CuisineType;
  inStock: boolean;
}

export interface ShoppingListItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  matchedProductId: string | null;
  notes: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "driver_assigned"
  | "picked_up"
  | "delivering"
  | "delivered"
  | "cancelled";

export type DeliveryProvider = "pickup" | "hungry-panda" | "in-house";

export interface Order {
  id: string;
  storeId: string;
  storeName: string;
  items: Array<{ productId: string; name: string; quantity: number; unitPrice: number }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  deliveryProvider: DeliveryProvider;
  deliveryAddress: string;
  customerName: string;
  customerPhone: string;
  driverName: string | null;
  driverPhone: string | null;
  driverVehicle: string | null;
  hungryPandaOrderId: string | null;
  trackingUrl: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceParseResult {
  transcript: string;
  language: VoiceLanguage;
  query: string;
  cuisine: CuisineType | null;
  location: string | null;
  product: string | null;
  intent: "search_store" | "search_product" | "add_to_list" | "order" | "unknown";
  stores: Store[];
  products: Product[];
}

export const CUISINE_LABELS: Record<CuisineType, string> = {
  chinese: "Chinese 中文",
  korean: "Korean 한국",
  japanese: "Japanese 日本",
  filipino: "Filipino",
  indian: "Indian भारत",
  vietnamese: "Vietnamese",
  thai: "Thai",
  "pan-asian": "Pan-Asian",
};

export const CUISINE_COLORS: Record<CuisineType, string> = {
  chinese: "#dc2626",
  korean: "#2563eb",
  japanese: "#7c3aed",
  filipino: "#ea580c",
  indian: "#ca8a04",
  vietnamese: "#059669",
  thai: "#db2777",
  "pan-asian": "#64748b",
};