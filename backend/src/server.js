import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { db, getSettings, serializeProduct, upsertSettings } from "./db.js";
import { createSessionToken, requireAdmin, verifyPassword } from "./auth.js";
import { seedIfEmpty } from "./seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = process.env.UPLOADS_DIR || path.resolve(__dirname, "../uploads");
const frontendDistDir = path.resolve(__dirname, "../../frontend/dist");
fs.mkdirSync(uploadsDir, { recursive: true });

seedIfEmpty();

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true
});

await app.register(multipart, {
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});

await app.register(fastifyStatic, {
  root: uploadsDir,
  prefix: "/uploads/",
  decorateReply: false
});

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function uniqueSlug(baseName, excludeId = null) {
  const base = slugify(baseName) || "peca";
  let candidate = base;
  let suffix = 2;
  while (true) {
    const existing = excludeId
      ? db.prepare("SELECT id FROM products WHERE slug = ? AND id != ?").get(candidate, excludeId)
      : db.prepare("SELECT id FROM products WHERE slug = ?").get(candidate);
    if (!existing) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

app.get("/api/health", async () => ({ ok: true, timestamp: new Date().toISOString() }));

app.get("/api/store", async () => {
  const settings = getSettings();
  const rows = db
    .prepare("SELECT * FROM products WHERE active = 1 ORDER BY featured DESC, id DESC")
    .all();
  const products = rows.map(serializeProduct);
  const categories = [...new Set(products.map((p) => p.category))];
  return { settings, categories, products };
});

app.post("/api/orders", async (request, reply) => {
  const body = request.body || {};
  const customerName = String(body.customerName || "").trim();
  const customerPhone = String(body.customerPhone || "").trim();
  const customerCity = String(body.customerCity || "").trim();
  const deliveryMethod = String(body.deliveryMethod || "Combinar no WhatsApp").trim();
  const notes = String(body.notes || "").trim();
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!customerName || !customerPhone || rawItems.length === 0) {
    return reply.code(400).send({ error: "Informe nome, WhatsApp e pelo menos 1 peça." });
  }

  const normalizedItems = [];
  let totalCents = 0;

  for (const item of rawItems) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
      return reply.code(400).send({ error: "Item de pedido inválido." });
    }
    const row = db.prepare("SELECT * FROM products WHERE id = ? AND active = 1").get(productId);
    if (!row) {
      return reply.code(400).send({ error: "Uma das peças selecionadas não está mais disponível." });
    }
    const product = serializeProduct(row);
    const color = String(item.color || "").trim();
    const size = String(item.size || "").trim();
    const lineTotalCents = product.priceCents * quantity;
    totalCents += lineTotalCents;

    normalizedItems.push({
      productId: product.id,
      name: product.name,
      category: product.category,
      size: size || (product.sizes[0] || "Único"),
      color: color || (product.colors[0] || "Padrão"),
      quantity,
      unitPriceCents: product.priceCents,
      lineTotalCents
    });
  }

  const code = `AT-${Math.floor(1000 + Math.random() * 9000)}`;
  const info = db
    .prepare(
      `INSERT INTO orders (code, customer_name, customer_phone, customer_city, delivery_method, items_json, total_cents, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'novo')`
    )
    .run(
      code,
      customerName,
      customerPhone,
      customerCity,
      deliveryMethod,
      JSON.stringify(normalizedItems),
      totalCents,
      notes
    );

  return reply.code(201).send({
    id: info.lastInsertRowid,
    code,
    totalCents,
    items: normalizedItems
  });
});

/* ======================== ADMIN AUTH & CRUD ======================== */
app.post("/api/admin/login", async (request, reply) => {
  const password = request.body?.password;
  if (!verifyPassword(password)) {
    return reply.code(401).send({ error: "Senha incorreta." });
  }
  return { token: createSessionToken() };
});

app.get("/api/admin/products", { preHandler: requireAdmin }, async () => {
  const rows = db.prepare("SELECT * FROM products ORDER BY id DESC").all();
  return { products: rows.map(serializeProduct) };
});

app.post("/api/admin/products", { preHandler: requireAdmin }, async (request, reply) => {
  const b = request.body || {};
  const name = String(b.name || "").trim();
  const category = String(b.category || "").trim();
  const priceCents = Math.round(Number(b.priceCents || 0));
  if (!name || !category || !Number.isFinite(priceCents) || priceCents <= 0) {
    return reply.code(400).send({ error: "Nome, categoria e preço válido são obrigatórios." });
  }

  const slug = uniqueSlug(name);
  const sizes = Array.isArray(b.sizes) ? b.sizes.map((s) => String(s).trim()).filter(Boolean) : ["P", "M", "G"];
  const colors = Array.isArray(b.colors) ? b.colors.map((c) => String(c).trim()).filter(Boolean) : [];
  const images = Array.isArray(b.images) ? b.images.map((u) => String(u).trim()).filter(Boolean) : [];
  const stock = Math.max(0, Math.round(Number(b.stock ?? 10)));
  const badge = String(b.badge || "").trim();
  const description = String(b.description || "").trim();
  const active = b.active === false ? 0 : 1;
  const featured = b.featured ? 1 : 0;

  const res = db
    .prepare(
      `INSERT INTO products (slug, name, category, price_cents, sizes_json, colors_json, images_json, stock, badge, description, active, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      name,
      category,
      priceCents,
      JSON.stringify(sizes),
      JSON.stringify(colors),
      JSON.stringify(images),
      stock,
      badge,
      description,
      active,
      featured
    );

  const created = db.prepare("SELECT * FROM products WHERE id = ?").get(res.lastInsertRowid);
  return reply.code(201).send({ product: serializeProduct(created) });
});

app.put("/api/admin/products/:id", { preHandler: requireAdmin }, async (request, reply) => {
  const id = Number(request.params.id);
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!existing) return reply.code(404).send({ error: "Produto não encontrado." });

  const b = request.body || {};
  const name = String(b.name ?? existing.name).trim();
  const category = String(b.category ?? existing.category).trim();
  const priceCents = b.priceCents !== undefined ? Math.round(Number(b.priceCents)) : existing.price_cents;
  if (!name || !category || !Number.isFinite(priceCents) || priceCents <= 0) {
    return reply.code(400).send({ error: "Dados do produto inválidos." });
  }

  const slug = uniqueSlug(name, id);
  const sizes = Array.isArray(b.sizes)
    ? b.sizes.map((s) => String(s).trim()).filter(Boolean)
    : JSON.parse(existing.sizes_json);
  const colors = Array.isArray(b.colors)
    ? b.colors.map((c) => String(c).trim()).filter(Boolean)
    : JSON.parse(existing.colors_json);
  const images = Array.isArray(b.images)
    ? b.images.map((u) => String(u).trim()).filter(Boolean)
    : JSON.parse(existing.images_json);
  const stock = b.stock !== undefined ? Math.max(0, Math.round(Number(b.stock))) : existing.stock;
  const badge = b.badge !== undefined ? String(b.badge).trim() : existing.badge;
  const description = b.description !== undefined ? String(b.description).trim() : existing.description;
  const active = b.active !== undefined ? (b.active ? 1 : 0) : existing.active;
  const featured = b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured;

  db.prepare(
    `UPDATE products
     SET slug = ?, name = ?, category = ?, price_cents = ?, sizes_json = ?, colors_json = ?,
         images_json = ?, stock = ?, badge = ?, description = ?, active = ?, featured = ?,
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    slug,
    name,
    category,
    priceCents,
    JSON.stringify(sizes),
    JSON.stringify(colors),
    JSON.stringify(images),
    stock,
    badge,
    description,
    active,
    featured,
    id
  );

  const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  return { product: serializeProduct(updated) };
});

app.delete("/api/admin/products/:id", { preHandler: requireAdmin }, async (request, reply) => {
  const id = Number(request.params.id);
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  if (res.changes === 0) return reply.code(404).send({ error: "Produto não encontrado." });
  return { ok: true };
});

app.post("/api/admin/upload", { preHandler: requireAdmin }, async (request, reply) => {
  const data = await request.file();
  if (!data) return reply.code(400).send({ error: "Nenhum arquivo enviado." });

  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
  if (!allowed.has(data.mimetype)) {
    return reply.code(400).send({ error: "Formato inválido. Use JPG, PNG, WebP ou AVIF." });
  }

  const ext = path.extname(data.filename || "").toLowerCase() || ".webp";
  const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const target = path.join(uploadsDir, safeName);
  await pipeline(data.file, fs.createWriteStream(target));

  return reply.code(201).send({ url: `/uploads/${safeName}` });
});

app.get("/api/admin/orders", { preHandler: requireAdmin }, async () => {
  const rows = db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 100").all();
  return {
    orders: rows.map((r) => ({
      id: r.id,
      code: r.code,
      customerName: r.customer_name,
      customerPhone: r.customer_phone,
      customerCity: r.customer_city,
      deliveryMethod: r.delivery_method,
      items: JSON.parse(r.items_json || "[]"),
      totalCents: r.total_cents,
      notes: r.notes,
      status: r.status,
      createdAt: r.created_at
    }))
  };
});

app.patch("/api/admin/orders/:id", { preHandler: requireAdmin }, async (request, reply) => {
  const id = Number(request.params.id);
  const status = String(request.body?.status || "").trim();
  const allowedStatuses = new Set(["novo", "confirmado", "enviado", "concluido", "cancelado"]);
  if (!allowedStatuses.has(status)) {
    return reply.code(400).send({ error: "Status inválido." });
  }
  const res = db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  if (res.changes === 0) return reply.code(404).send({ error: "Pedido não encontrado." });
  return { ok: true, status };
});

app.put("/api/admin/settings", { preHandler: requireAdmin }, async (request) => {
  const settings = upsertSettings(request.body || {});
  return { settings };
});

/* Optionally serve built frontend in single-container VPS mode */
if (fs.existsSync(frontendDistDir)) {
  await app.register(fastifyStatic, {
    root: frontendDistDir,
    prefix: "/",
    decorateReply: false
  });
  const indexHtml = fs.readFileSync(path.join(frontendDistDir, "index.html"), "utf8");
  app.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith("/api/") || request.url.startsWith("/uploads/")) {
      return reply.code(404).send({ error: "Rota não encontrada." });
    }
    return reply.type("text/html; charset=utf-8").send(indexHtml);
  });
}

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || "0.0.0.0";
await app.listen({ port, host });
