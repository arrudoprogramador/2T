import type { OrderRecord, Product, StoreSettings } from "./types";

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
  const data = await res.json().catch(() => ({}));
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

export function fetchStore() {
  return request<{ settings: StoreSettings; categories: string[]; products: Product[] }>("/api/store");
}

export function createOrder(payload: {
  customerName: string;
  customerPhone: string;
  customerCity: string;
  deliveryMethod: string;
  notes: string;
  items: Array<{ productId: number; size: string; color: string; quantity: number }>;
}) {
  return request<{ id: number; code: string; totalCents: number }>("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload)
  });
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
