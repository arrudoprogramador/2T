export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  sizes: string[];
  colors: string[];
  images: string[];
  stock: number;
  badge: string;
  description: string;
  active: boolean;
  featured: boolean;
}

export interface StoreSettings {
  store_name: string;
  store_tagline: string;
  whatsapp: string;
  instagram: string;
  address: string;
  hours: string;
  announcement: string;
  about_text: string;
  shipping_policy: string;
  exchange_policy: string;
  min_order_note: string;
}

export interface CartItem {
  key: string;
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface OrderRecord {
  id: number;
  code: string;
  customerName: string;
  customerPhone: string;
  customerCity: string;
  deliveryMethod: string;
  items: Array<{
    productId: number;
    name: string;
    category: string;
    size: string;
    color: string;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
  }>;
  totalCents: number;
  notes: string;
  status: "novo" | "confirmado" | "enviado" | "concluido" | "cancelado";
  createdAt: string;
}
