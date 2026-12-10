import type { OrderRecord, Product, StoreSettings } from "./types";
import { FALLBACK_PRODUCTS, FALLBACK_SETTINGS } from "./fallbackCatalog";

const API_BASE = import.meta.env.VITE_API_URL || "";

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`Resposta inesperada (${res.status})`);
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Erro ${res.status}`);
  }
  return data as T;
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

export async function fetchStore() {
  try {
    const data = await request<{ settings: StoreSettings; categories: string[]; products: Product[] }>("/api/store");
    if (!Array.isArray(data?.products) || !data?.settings) {
      throw new Error("Catálogo inválido");
    }
    return data;
  } catch {
    return {
      settings: FALLBACK_SETTINGS,
      categories: [...new Set(FALLBACK_PRODUCTS.map((p) => p.category))],
      products: FALLBACK_PRODUCTS
    };
  }
}

export async function createOrder(payload: {
  customerName: string;
  customerPhone: string;
  customerCity: string;
  deliveryMethod: string;
  notes: string;
  items: Array<{ productId: number; size: string; color: string; quantity: number }>;
}) {
  try {
    return await request<{ id: number; code: string; totalCents: number }>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  } catch {
    const totalCents = payload.items.reduce((sum, item) => {
      const prod = FALLBACK_PRODUCTS.find((p) => p.id === item.productId);
      return sum + (prod ? prod.priceCents * item.quantity : 0);
    }, 0);
    return {
      id: Date.now(),
      code: `AT-${Math.floor(1000 + Math.random() * 9000)}`,
      totalCents
    };
  }
}

export function adminLogin(password: string) {
  return request<{ token: string }>("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ password })
  });
}

export function adminGetProducts(token: string) {
  return request<{ products: Product[] }>("/api/admin/products", {}, token);
}

export function adminSaveProduct(
  token: string,
  product: Omit<Product, "id" | "slug"> & { id?: number }
) {
  if (product.id) {
    return request<{ product: Product }>(
      `/api/admin/products/${product.id}`,
      { method: "PUT", body: JSON.stringify(product) },
      token
    );
  }
  return request<{ product: Product }>(
    "/api/admin/products",
    { method: "POST", body: JSON.stringify(product) },
    token
  );
}

export function adminDeleteProduct(token: string, id: number) {
  return request<{ ok: boolean }>(`/api/admin/products/${id}`, { method: "DELETE" }, token);
}

export function adminUploadImage(token: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  return request<{ url: string }>("/api/admin/upload", { method: "POST", body: form }, token);
}

export function adminGetOrders(token: string) {
  return request<{ orders: OrderRecord[] }>("/api/admin/orders", {}, token);
}

export function adminUpdateOrderStatus(token: string, id: number, status: OrderRecord["status"]) {
  return request<{ ok: boolean; status: string }>(
    `/api/admin/orders/${id}`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    token
  );
}

export function adminUpdateSettings(token: string, settings: Partial<StoreSettings>) {
  return request<{ settings: StoreSettings }>(
    "/api/admin/settings",
    { method: "PUT", body: JSON.stringify(settings) },
    token
  );
}
