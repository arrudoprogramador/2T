import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR || path.resolve(__dirname, "../data");
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, "store.db");
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price_cents INTEGER NOT NULL DEFAULT 0,
    sizes_json TEXT NOT NULL DEFAULT '["P","M","G"]',
    colors_json TEXT NOT NULL DEFAULT '[]',
    images_json TEXT NOT NULL DEFAULT '[]',
    stock INTEGER NOT NULL DEFAULT 10,
    badge TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_city TEXT NOT NULL DEFAULT '',
    delivery_method TEXT NOT NULL DEFAULT 'Combinar no WhatsApp',
    items_json TEXT NOT NULL,
    total_cents INTEGER NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'novo',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export const DEFAULT_SETTINGS = {
  store_name: "Atelier Fala Tu",
  store_tagline: "Moda feminina com corte, cor e presença",
  whatsapp: "5511962855975",
  instagram: "fala.tu.maravilhosa",
  address: "São Paulo, SP — Atendimento online e retirada agendada",
  hours: "Seg a Sex, 9h às 18h · Sáb, 9h às 14h",
  announcement: "Envio para todo o Brasil · Atendimento personalizado no WhatsApp · Novidades toda semana",
  about_text:
    "Peças selecionadas para vestir o seu dia com caimento, conforto e personalidade. Do básico bem cortado ao look de destaque, tudo com atendimento próximo.",
  shipping_policy: "Envio via Correios, transportadora ou motoboy na região. Prazo calculado na confirmação do pedido.",
  exchange_policy: "Trocas em até 7 dias corridos após o recebimento, com etiqueta intacta e sem sinais de uso.",
  min_order_note: "Sem pedido mínimo no varejo. Consulte condições especiais para atacado no WhatsApp."
};

export function getSettings() {
  const rows = db.prepare("SELECT key, value FROM store_settings").all();
  const result = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

export function upsertSettings(entries) {
  const stmt = db.prepare(
    "INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  for (const [key, value] of Object.entries(entries)) {
    if (key in DEFAULT_SETTINGS && typeof value === "string") {
      stmt.run(key, value.trim());
    }
  }
  return getSettings();
}

export function serializeProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    priceCents: row.price_cents,
    sizes: JSON.parse(row.sizes_json || "[]"),
    colors: JSON.parse(row.colors_json || "[]"),
    images: JSON.parse(row.images_json || "[]"),
    stock: row.stock,
    badge: row.badge,
    description: row.description,
    active: Boolean(row.active),
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
