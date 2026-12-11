import { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Heart, Sun, Moon, Search, Settings, LayoutGrid, List } from "lucide-react";
import { fetchStore, formatBRL } from "./api";
import { ProductModal } from "./components/ProductModal";
import { CartDrawer } from "./components/CartDrawer";
import { AdminPanel } from "./components/AdminPanel";
import type { CartItem, Product, StoreSettings } from "./types";

const FALLBACK_SETTINGS: StoreSettings = {
  store_name: "Fala Tu Maravilhosa",
  store_tagline: "Vista seu brilho",
  whatsapp: "5511962855975",
  instagram: "fala.tu.maravilhosa",
  address: "Consulte endereço e retirada ao concluir seu pedido",
  hours: "Seg a Sex, 9h às 18h · Sáb, 9h às 14h",
  announcement: "MODA FEMININA · SEU PEDIDO, DIRETO NO WHATSAPP · ATACADO · FRETE COMBINADO · VISTA SEU BRILHO",
  about_text:
    "Moda feminina para expressar seu estilo com cor, personalidade e leveza. Explore as peças da Fala Tu Maravilhosa e escolha os looks que combinam com você.",
  shipping_policy: "Envio para todo o Brasil via Correios, transportadora ou frete combinado no WhatsApp.",
  exchange_policy: "Trocas em até 7 dias corridos após o recebimento, com etiqueta intacta e sem sinais de uso.",
  min_order_note: "Varejo e atacado. Consulte condições especiais pelo WhatsApp."
};

const MOTIVATIONAL_PHRASES = [
  "Seu estilo não precisa pedir licença.",
  "Vista o que faz você se sentir bem.",
  "Hoje é um ótimo dia para brilhar do seu jeito.",
  "Sua personalidade é o melhor detalhe do look."
];

const QUICK_CATEGORIES = [
  { id: "Croppeds e Blusas", label: "◈ Blusas" },
  { id: "Bodies", label: "◉ Bodies" },
  { id: "Vestidos", label: "◒ Vestidos" },
  { id: "Saias", label: "◔ Saias" },
  { id: "Jeans", label: "╱ Jeans" },
  { id: "all", label: "✳ Todas as peças" },
  { id: "favorites", label: "♡ Favoritos" }
];

const PAGE_SIZE = 12;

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
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "name">("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [phraseIndex, setPhraseIndex] = useState(0);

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

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [selectedCategory, selectedSize, search, sort]);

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

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleLimit),
    [filteredProducts, visibleLimit]
  );

  function addToBag(product: Product, size: string, color: string, quantity: number) {
    const key = `${product.id}::${size}::${color}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [...prev, { key, product, size, color, quantity }];
    });
    notify(`${product.name} (${size}) adicionado ao carrinho.`);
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

  function selectQuickCategory(catId: string) {
    setSelectedCategory(catId);
    document.getElementById("vitrine")?.scrollIntoView({ behavior: "smooth" });
  }

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const instagramHandle = settings.instagram.replace(/^@/, "");

  return (
    <>
      <div className={`announcement-bar ${marqueePaused ? "paused" : ""}`} aria-label="Informação da loja">
        <div className="announcement-track">
          <div className="announcement-group">
            <span>✳ MODA FEMININA</span>
            <span>SEU PEDIDO, DIRETO NO WHATSAPP</span>
            <span>✳ ATACADO</span>
            <span>FRETE COMBINADO</span>
            <span>✳ VISTA SEU BRILHO</span>
          </div>
          <div className="announcement-group" aria-hidden="true">
            <span>✳ MODA FEMININA</span>
            <span>SEU PEDIDO, DIRETO NO WHATSAPP</span>
            <span>✳ ATACADO</span>
            <span>FRETE COMBINADO</span>
            <span>✳ VISTA SEU BRILHO</span>
          </div>
        </div>
        <button
          className="announcement-motion-toggle"
          type="button"
          aria-label={marqueePaused ? "Retomar movimento da faixa" : "Pausar movimento da faixa"}
          aria-pressed={marqueePaused}
          onClick={() => setMarqueePaused((p) => !p)}
        >
          {marqueePaused ? "▶" : "Ⅱ"}
        </button>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <button type="button" className="brand-logo-wrap" onClick={() => switchRoute("store")}>
            <img className="brand-logo-img" src="/assets/logo-fala-tu.png" alt="Logo Fala Tu Maravilhosa" width={46} height={46} />
            <span>
              <span className="brand-word">Fala Tu</span>
              <span className="brand-subtitle">MARAVILHOSA</span>
            </span>
          </button>

          {route === "store" && (
            <nav className="header-nav" aria-label="Navegação principal">
              <a href="#inicio">Início</a>
              <a href="#vitrine">Vitrine</a>
              <a href="#sobre">Sobre</a>
              <a href="#localizacao">Localização</a>
              <a href="#contato">Seu pedido</a>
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
                <span>Carrinho</span>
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
        <main id="inicio">
          <section className="hero-fala-tu">
            <div className="container hero-fala-grid">
              <div>
                <p className="simple-eyebrow">FALA TU MARAVILHOSA · MODA FEMININA</p>
                <h1 className="hero-fala-title">
                  Fala tu,
                  <br />
                  <em>maravilhosa!</em>
                </h1>
                <p className="simple-store-copy">
                  Moda feminina para vestir a sua personalidade. Conheça nossas peças, escolha suas favoritas e encontre o que combina com você.
                </p>
                <div className="hero-cta-row">
                  <a className="btn btn-primary" href="#vitrine">
                    Conhecer a coleção <span aria-hidden="true">↗</span>
                  </a>
                  <a className="simple-about-link" href="#sobre">
                    Sobre a loja <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>

              <div className="simple-model-wrap">
                <img
                  className="hero-model-img"
                  src="/assets/hero-model-cutout.png"
                  alt="Modelo da campanha Fala Tu Maravilhosa"
                />
              </div>
            </div>
          </section>

          <section className="quick-categories" aria-label="Categorias rápidas">
            <div className="quick-track">
              {QUICK_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`quick-pill ${selectedCategory === item.id ? "active" : ""}`}
                  onClick={() => selectQuickCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          <section id="vitrine" className="catalog-section container">
            <div className="section-header" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem" }}>
              <div>
                <p className="section-kicker">ESCOLHIDAS A DEDO PRA VOCÊ</p>
                <h2 className="section-title">
                  A vitrine <em>Fala Tu Maravilhosa</em>
                </h2>
                <p className="section-subtitle">
                  {filteredProducts.length} {filteredProducts.length === 1 ? "peça encontrada" : "peças encontradas"}
                </p>
              </div>

              <div className="view-toggle" role="group" aria-label="Modo de visualização">
                <button
                  type="button"
                  className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
                  aria-pressed={viewMode === "grid"}
                  aria-label="Visualizar em grade"
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  className={`view-btn ${viewMode === "list" ? "active" : ""}`}
                  aria-pressed={viewMode === "list"}
                  aria-label="Visualizar em lista"
                  onClick={() => setViewMode("list")}
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            <div className="filter-bar">
              <div className="category-pills" role="group" aria-label="Filtrar por categoria">
                <button
                  type="button"
                  className={`pill ${selectedCategory === "all" ? "active" : ""}`}
                  onClick={() => setSelectedCategory("all")}
                >
                  Tudo ({products.length})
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
                    placeholder="Buscar blusas, bodies, jeans..."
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
                  <option value="featured">Em destaque</option>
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
                Não encontramos peças com essa busca. Tente outra palavra, maravilhosa.
              </div>
            ) : (
              <>
                <div className="product-grid" data-view={viewMode}>
                  {displayedProducts.map((product) => {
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

                {visibleLimit < filteredProducts.length && (
                  <div className="load-more-wrap">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                    >
                      Ver mais peças ({filteredProducts.length - visibleLimit} restantes) ↓
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          <section className="whatsapp-banner container" aria-label="Atendimento pelo WhatsApp">
            <div className="banner-copy">
              <p>É MODA, É FALA TU.</p>
              <h2>
                Gostou? <em>Leva.</em>
              </h2>
              <span>Monte seu carrinho com suas peças favoritas e finalize seu pedido com a gente pelo WhatsApp.</span>
            </div>
            <a className="button-light" href="#vitrine">
              Bora escolher <span aria-hidden="true">↗</span>
            </a>
          </section>

          <section id="sobre" className="story-section container" aria-labelledby="story-heading">
            <div>
              <p className="section-kicker">FEITA PARA VOCÊ</p>
              <h2 id="story-heading" className="section-title">
                Um pouco da <em>Fala Tu.</em>
              </h2>
            </div>

            <div className="story-grid">
              <article className="story-card">
                <span className="story-index">01 / SOBRE A LOJA</span>
                <h3>Moda com a sua cara.</h3>
                <p style={{ color: "var(--ink-muted)" }}>{settings.about_text}</p>
                <div className="story-badges">
                  <span className="story-badge">↗ Envio para todo Brasil</span>
                  <span className="story-badge">↗ Pedido pelo carrinho</span>
                  <span className="story-badge">✓ Compra segura</span>
                </div>
              </article>

              <article className="story-card">
                <span className="story-index">02 / COMO COMPRAR</span>
                <h3>Simples &amp; rápido.</h3>
                <ol className="how-to-buy">
                  <li>
                    <b>1.</b> Escolha suas peças na vitrine
                  </li>
                  <li>
                    <b>2.</b> Adicione ao carrinho
                  </li>
                  <li>
                    <b>3.</b> Finalize pelo WhatsApp
                  </li>
                  <li>
                    <b>4.</b> Receba no conforto da sua casa
                  </li>
                </ol>
              </article>
            </div>
          </section>

          <section id="localizacao" className="location-section container" aria-labelledby="location-heading">
            <div>
              <p className="section-kicker">VAMOS NOS ENCONTRAR?</p>
              <h2 id="location-heading" className="section-title">
                Fala Tu no <em>mapa.</em>
              </h2>
            </div>

            <div className="location-grid">
              <div className="map-panel">
                <div className="map-placeholder">
                  <span className="map-pin" aria-hidden="true">
                    ✳
                  </span>
                  <div>
                    <strong style={{ display: "block", marginBottom: "0.25rem" }}>Vamos conversar?</strong>
                    <span style={{ color: "var(--ink-muted)", fontSize: "0.9rem" }}>{settings.address}</span>
                  </div>
                </div>
                <div className="location-extras">
                  <div className="loc-extra">
                    <strong>Horário</strong>
                    <span>{settings.hours}</span>
                  </div>
                  <div className="loc-extra">
                    <strong>WhatsApp</strong>
                    <span>{settings.whatsapp}</span>
                  </div>
                  <a
                    className="loc-extra"
                    href={`https://www.instagram.com/${instagramHandle}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <strong>Instagram</strong>
                    <span>@{instagramHandle} ↗</span>
                  </a>
                </div>
              </div>

              <aside className="review-panel">
                <p className="section-kicker">POLÍTICAS E ENTREGA</p>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", marginBottom: "0.85rem" }}>
                  Atendimento transparente
                </h3>
                <p style={{ fontSize: "0.92rem", color: "var(--ink-muted)", marginBottom: "0.75rem" }}>
                  <strong>Envio:</strong> {settings.shipping_policy}
                </p>
                <p style={{ fontSize: "0.92rem", color: "var(--ink-muted)", marginBottom: "0.75rem" }}>
                  <strong>Trocas:</strong> {settings.exchange_policy}
                </p>
                <p style={{ fontSize: "0.88rem", color: "var(--ink-muted)" }}>{settings.min_order_note}</p>
              </aside>
            </div>
          </section>

          <section id="contato" className="newsletter-section container" aria-labelledby="newsletter-title">
            <div className="newsletter-inner">
              <div>
                <p className="section-kicker">✳ DO SEU JEITO</p>
                <h2 id="newsletter-title">
                  Seu próximo look começa na <em>vitrine.</em>
                </h2>
                <p style={{ color: "var(--ink-muted)" }}>
                  Escolha seus produtos, adicione ao carrinho e confira o pedido. O WhatsApp será aberto apenas quando você finalizar a compra.
                </p>
              </div>
              <div className="purchase-steps">
                <span className="purchase-step">
                  <b>01</b> Escolha as peças do catálogo
                </span>
                <span className="purchase-step">
                  <b>02</b> Confira seu carrinho
                </span>
                <span className="purchase-step">
                  <b>03</b> Finalize o pedido no WhatsApp
                </span>
              </div>
            </div>
          </section>

          <section className="motivation-section container" aria-label="Frases para inspirar">
            <div className="motivation-label">
              <span aria-hidden="true">✳</span>
              <p>UM RECADO PRA VOCÊ</p>
              <span aria-hidden="true">✳</span>
            </div>
            <div className="phrase-carousel">
              <button
                type="button"
                className="phrase-control"
                aria-label="Frase anterior"
                onClick={() =>
                  setPhraseIndex((i) => (i - 1 + MOTIVATIONAL_PHRASES.length) % MOTIVATIONAL_PHRASES.length)
                }
              >
                ←
              </button>
              <blockquote>{MOTIVATIONAL_PHRASES[phraseIndex]}</blockquote>
              <button
                type="button"
                className="phrase-control"
                aria-label="Próxima frase"
                onClick={() => setPhraseIndex((i) => (i + 1) % MOTIVATIONAL_PHRASES.length)}
              >
                →
              </button>
            </div>
            <span className="phrase-counter">
              {phraseIndex + 1} / {MOTIVATIONAL_PHRASES.length}
            </span>
          </section>

          <section className="brand-note container" aria-label="Sobre a Fala Tu Maravilhosa">
            <span className="note-mark" aria-hidden="true">
              ✳
            </span>
            <p>
              UM TANTO DE COR, <strong>UM MONTÃO DE VOCÊ.</strong>
            </p>
            <span className="note-mark" aria-hidden="true">
              ✳
            </span>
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
              <p className="footer-muted">Moda feminina pra chegar e ser lembrada.</p>
            </div>

            <div className="footer-links">
              <strong>Atendimento</strong>
              <span>{settings.hours}</span>
              <a
                href={`https://www.instagram.com/${instagramHandle}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram @{instagramHandle} ↗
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
            <span>Feito pra você brilhar ✳</span>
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
