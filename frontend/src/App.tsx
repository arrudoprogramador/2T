import { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Heart, Sun, Moon, Search, Sparkles, ShieldCheck, Truck, RefreshCw, Settings } from "lucide-react";
import { fetchStore, formatBRL } from "./api";
import { ProductModal } from "./components/ProductModal";
import { CartDrawer } from "./components/CartDrawer";
import { AdminPanel } from "./components/AdminPanel";
import type { CartItem, Product, StoreSettings } from "./types";

const FALLBACK_SETTINGS: StoreSettings = {
  store_name: "Atelier Fala Tu",
  store_tagline: "Moda feminina com corte, cor e presença",
  whatsapp: "5511962855975",
  instagram: "fala.tu.maravilhosa",
  address: "São Paulo, SP",
  hours: "Seg a Sex, 9h às 18h",
  announcement: "Envio para todo o Brasil · Atendimento personalizado no WhatsApp",
  about_text: "Peças selecionadas para vestir o seu dia com caimento, conforto e personalidade.",
  shipping_policy: "Envio via Correios, transportadora ou motoboy na região.",
  exchange_policy: "Trocas em até 7 dias corridos após o recebimento, com etiqueta intacta.",
  min_order_note: "Sem pedido mínimo no varejo."
};

export function App() {
  const [settings, setSettings] = useState<StoreSettings>(FALLBACK_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [route, setRoute] = useState<"store" | "admin">(() =>
    window.location.pathname.startsWith("/admin") ? "admin" : "store"
  );

  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("atelier-theme") === "dark" ? "dark" : "light"
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "name">("featured");

  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("atelier-favorites") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("atelier-cart") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("atelier-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("atelier-favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("atelier-cart", JSON.stringify(cart));
  }, [cart]);

  async function loadStore() {
    setLoading(true);
    try {
      const data = await fetchStore();
      setSettings(data.settings || FALLBACK_SETTINGS);
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch {
      notify("Não foi possível carregar o catálogo agora.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStore();
  }, []);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }

  function switchRoute(next: "store" | "admin") {
    setRoute(next);
    const targetPath = next === "admin" ? "/admin" : "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const allSizes = useMemo(() => [...new Set(products.flatMap((p) => p.sizes))], [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory === "favorites" && !favorites.includes(p.id)) return false;
      if (selectedCategory !== "all" && selectedCategory !== "favorites" && p.category !== selectedCategory) {
        return false;
      }
      if (selectedSize !== "all" && !p.sizes.includes(selectedSize)) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.description} ${p.colors.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "price-asc") list = [...list].sort((a, b) => a.priceCents - b.priceCents);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.priceCents - a.priceCents);
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    return list;
  }, [products, selectedCategory, selectedSize, search, sort, favorites]);

  function addToBag(product: Product, size: string, color: string, quantity: number) {
    const key = `${product.id}::${size}::${color}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [...prev, { key, product, size, color, quantity }];
    });
    notify(`${product.name} (${size}) adicionado à sacola.`);
  }

  function updateQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function toggleFavorite(id: number) {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      notify(exists ? "Removido dos favoritos." : "Salvo nos favoritos.");
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="topbar">{settings.announcement}</div>

      <header className="site-header">
        <div className="container header-inner">
          <button type="button" className="brand-mark" onClick={() => switchRoute("store")} style={{ textAlign: "left" }}>
            <span className="brand-title">{settings.store_name}</span>
            <span className="brand-sub">{settings.store_tagline}</span>
          </button>

          {route === "store" && (
            <nav className="header-nav" aria-label="Navegação principal">
              <a href="#vitrine">Vitrine</a>
              <a href="#sobre">Sobre</a>
              <a href="#politicas">Envio e Trocas</a>
            </nav>
          )}

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Alternar tema"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            >
              {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Painel administrativo"
              title="Painel da loja"
              onClick={() => switchRoute(route === "admin" ? "store" : "admin")}
            >
              <Settings size={17} />
            </button>

            {route === "store" && (
              <button type="button" className="bag-btn" onClick={() => setDrawerOpen(true)}>
                <ShoppingBag size={16} />
                <span>Sacola</span>
                <span className="bag-count">{totalBagCount}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {route === "admin" ? (
        <AdminPanel
          settings={settings}
          onSettingsUpdated={setSettings}
          onCatalogChanged={loadStore}
          onExitAdmin={() => switchRoute("store")}
          onNotify={notify}
        />
      ) : (
        <main>
          <section className="hero-section">
            <div className="container hero-grid">
              <div>
                <h1 className="hero-headline">
                  Peças pensadas para o seu ritmo, sem cara de vitrine genérica.
                </h1>
                <p className="hero-copy">{settings.about_text}</p>
                <div className="hero-actions">
                  <a className="btn btn-primary" href="#vitrine">
                    Explorar coleção
                  </a>
                  <a className="btn btn-outline" href="#politicas">
                    Como funciona o pedido
                  </a>
                </div>
              </div>

              <div className="hero-card">
                <h2 className="hero-card-title">Compra simples, do jeito certo</h2>
                <ul className="hero-highlights">
                  <li>
                    <Sparkles size={18} style={{ color: "var(--accent)", flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Grade real por peça</strong>
                      Escolha tamanho, cor e quantidade direto na vitrine antes de enviar o pedido.
                    </div>
                  </li>
                  <li>
                    <Truck size={18} style={{ color: "var(--accent)", flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Entrega combinada com transparência</strong>
                      {settings.shipping_policy}
                    </div>
                  </li>
                  <li>
                    <ShieldCheck size={18} style={{ color: "var(--accent)", flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Pedido registrado com código</strong>
                      Cada compra gera um código único antes de abrir o WhatsApp da loja.
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section id="vitrine" className="catalog-section container">
            <div className="section-header">
              <div>
                <h2 className="section-title">Vitrine da loja</h2>
                <p className="section-subtitle">
                  {filteredProducts.length} {filteredProducts.length === 1 ? "peça encontrada" : "peças encontradas"}
                </p>
              </div>
            </div>

            <div className="filter-bar">
              <div className="category-pills" role="group" aria-label="Filtrar por categoria">
                <button
                  type="button"
                  className={`pill ${selectedCategory === "all" ? "active" : ""}`}
                  onClick={() => setSelectedCategory("all")}
                >
                  Todas ({products.length})
                </button>
                <button
                  type="button"
                  className={`pill ${selectedCategory === "favorites" ? "active" : ""}`}
                  onClick={() => setSelectedCategory("favorites")}
                >
                  Favoritos ({favorites.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`pill ${selectedCategory === cat ? "active" : ""}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="filter-controls">
                <div style={{ position: "relative" }}>
                  <Search
                    size={16}
                    style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--ink-muted)" }}
                  />
                  <input
                    className="input"
                    style={{ paddingLeft: "2.25rem" }}
                    type="search"
                    placeholder="Buscar por nome, cor ou tecido..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  className="select"
                  aria-label="Filtrar por tamanho"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                >
                  <option value="all">Todos os tamanhos</option>
                  {allSizes.map((s) => (
                    <option key={s} value={s}>
                      Tam. {s}
                    </option>
                  ))}
                </select>

                <select
                  className="select"
                  aria-label="Ordenar peças"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                >
                  <option value="featured">Destaques</option>
                  <option value="price-asc">Menor preço</option>
                  <option value="price-desc">Maior preço</option>
                  <option value="name">Nome A–Z</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p style={{ color: "var(--ink-muted)" }}>Carregando peças...</p>
            ) : filteredProducts.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--ink-muted)" }}>
                Nenhuma peça corresponde aos filtros atuais.
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const isFav = favorites.includes(product.id);
                  return (
                    <article key={product.id} className="product-card">
                      <div className="product-media" onClick={() => setActiveProduct(product)}>
                        {product.images[0] ? (
                          <img src={product.images[0]} alt={product.name} loading="lazy" />
                        ) : (
                          <div className="product-placeholder">
                            <span>{product.category}</span>
                            <strong>{product.name}</strong>
                          </div>
                        )}
                        {product.badge && <span className="badge-tag">{product.badge}</span>}
                        <button
                          type="button"
                          className={`fav-btn ${isFav ? "active" : ""}`}
                          aria-label={isFav ? "Remover dos favoritos" : "Favoritar"}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(product.id);
                          }}
                        >
                          <Heart size={16} fill={isFav ? "currentColor" : "none"} />
                        </button>
                      </div>

                      <div className="product-body">
                        <span className="product-category">{product.category}</span>
                        <h3 className="product-name" onClick={() => setActiveProduct(product)}>
                          {product.name}
                        </h3>
                        <p className="product-variants-meta">
                          Tam: {product.sizes.join(", ") || "Único"}
                          {product.colors.length > 0 ? ` · ${product.colors.length} cores` : ""}
                        </p>
                        <div className="product-footer">
                          <span className="product-price">{formatBRL(product.priceCents)}</span>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: "0.45rem 0.9rem", fontSize: "0.82rem" }}
                            onClick={() => setActiveProduct(product)}
                          >
                            Escolher
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section id="politicas" className="info-section container">
            <div className="info-grid" id="sobre">
              <article className="info-card">
                <Truck size={20} style={{ color: "var(--accent)" }} />
                <h3>Envio e prazos</h3>
                <p>{settings.shipping_policy}</p>
                <p style={{ fontSize: "0.84rem" }}>{settings.min_order_note}</p>
              </article>

              <article className="info-card">
                <RefreshCw size={20} style={{ color: "var(--accent)" }} />
                <h3>Política de trocas</h3>
                <p>{settings.exchange_policy}</p>
              </article>

              <article className="info-card">
                <ShieldCheck size={20} style={{ color: "var(--accent)" }} />
                <h3>Atendimento e local</h3>
                <p>{settings.address}</p>
                <p style={{ fontSize: "0.84rem" }}>Horário: {settings.hours}</p>
              </article>
            </div>
          </section>
        </main>
      )}

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem" }}>
                {settings.store_name}
              </strong>
              <p className="footer-muted">{settings.store_tagline}</p>
            </div>

            <div className="footer-links">
              <strong>Atendimento</strong>
              <span>{settings.hours}</span>
              <a
                href={`https://www.instagram.com/${settings.instagram.replace(/^@/, "")}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram @{settings.instagram.replace(/^@/, "")}
              </a>
            </div>

            <div className="footer-links">
              <strong>Gestão</strong>
              <button
                type="button"
                style={{ textAlign: "left" }}
                onClick={() => switchRoute("admin")}
              >
                Acessar painel da loja
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {settings.store_name}</span>
            <span>Catálogo próprio · Banco SQLite leve</span>
          </div>
        </div>
      </footer>

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAdd={addToBag}
        />
      )}

      {drawerOpen && (
        <CartDrawer
          items={cart}
          settings={settings}
          onClose={() => setDrawerOpen(false)}
          onUpdateQty={updateQty}
          onRemove={(key) => setCart((prev) => prev.filter((i) => i.key !== key))}
          onClear={() => setCart([])}
          onNotify={notify}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
