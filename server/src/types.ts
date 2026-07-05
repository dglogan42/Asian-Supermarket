export type CuisineType =
  | "chinese"
  | "korean"
  | "japanese"
  | "filipino"
  | "indian"
  | "vietnamese"
  | "thai"
  | "pan-asian";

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

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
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
  items: OrderItem[];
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

export type VoiceLanguage =
  | "mandarin"
  | "cantonese"
  | "korean"
  | "japanese"
  | "tagalog"
  | "hindi";

export interface VoiceParseResult {
  transcript: string;
  language: VoiceLanguage;
  query: string;
  cuisine: CuisineType | null;
  location: string | null;
  product: string | null;
  intent: "search_store" | "search_product" | "add_to_list" | "order" | "unknown";
}