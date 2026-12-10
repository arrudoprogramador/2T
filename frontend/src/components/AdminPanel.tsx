import { useEffect, useState } from "react";
import { Plus, Trash2, Upload, LogOut, Save, Edit3 } from "lucide-react";
import {
  adminDeleteProduct,
  adminGetOrders,
  adminGetProducts,
  adminLogin,
  adminSaveProduct,
  adminUpdateOrderStatus,
  adminUpdateSettings,
  adminUploadImage,
  formatBRL
} from "../api";
import type { OrderRecord, Product, StoreSettings } from "../types";

interface AdminPanelProps {
  settings: StoreSettings;
  onSettingsUpdated: (settings: StoreSettings) => void;
  onCatalogChanged: () => void;
  onExitAdmin: () => void;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  id: undefined as number | undefined,
  name: "",
  category: "Croppeds e Blusas",
  priceReais: "60.00",
  sizesText: "P, M, G",
  colorsText: "Preto, Off-white",
  images: [] as string[],
  stock: 10,
  badge: "",
  description: "",
  active: true,
  featured: false
};

export function AdminPanel({
  settings,
  onSettingsUpdated,
  onCatalogChanged,
  onExitAdmin,
  onNotify
}: AdminPanelProps) {
  const [token, setToken] = useState<string>(() => localStorage.getItem("atelier-admin-token") || "");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<"products" | "orders" | "settings">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!token) return;
    loadAdminData(token);
  }, [token]);

  async function loadAdminData(authToken: string) {
    try {
      const [pRes, oRes] = await Promise.all([adminGetProducts(authToken), adminGetOrders(authToken)]);
      setProducts(pRes.products);
      setOrders(oRes.orders);
    } catch {
      localStorage.removeItem("atelier-admin-token");
      setToken("");
      onNotify("Sessão expirada. Entre novamente.");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await adminLogin(password);
      localStorage.setItem("atelier-admin-token", res.token);
      setToken(res.token);
      setPassword("");
      onNotify("Painel liberado.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Senha incorreta.");
    }
  }

  function handleLogout() {
    localStorage.removeItem("atelier-admin-token");
    setToken("");
    onExitAdmin();
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploading(true);
    try {
      const { url } = await adminUploadImage(token, file);
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
      onNotify("Foto enviada!");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Erro ao enviar foto.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    const priceCents = Math.round(Number(form.priceReais.replace(",", ".")) * 100);
    if (!Number.isFinite(priceCents) || priceCents <= 0) {
      onNotify("Informe um preço válido.");
      return;
    }

    try {
      await adminSaveProduct(token, {
        id: form.id,
        name: form.name,
        category: form.category,
        priceCents,
        sizes: form.sizesText.split(",").map((s) => s.trim()).filter(Boolean),
        colors: form.colorsText.split(",").map((c) => c.trim()).filter(Boolean),
        images: form.images,
        stock: Number(form.stock) || 0,
        badge: form.badge,
        description: form.description,
        active: form.active,
        featured: form.featured
      });
      setForm(EMPTY_FORM);
      await loadAdminData(token);
      onCatalogChanged();
      onNotify(form.id ? "Peça atualizada!" : "Peça cadastrada!");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Erro ao salvar peça.");
    }
  }

  async function handleDeleteProduct(id: number) {
    if (!token || !confirm("Excluir esta peça do catálogo?")) return;
    try {
      await adminDeleteProduct(token, id);
      await loadAdminData(token);
      onCatalogChanged();
      onNotify("Peça removida.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Erro ao excluir.");
    }
  }

  async function handleOrderStatus(id: number, status: OrderRecord["status"]) {
    if (!token) return;
    try {
      await adminUpdateOrderStatus(token, id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      onNotify("Status do pedido atualizado.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Erro ao atualizar pedido.");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await adminUpdateSettings(token, settingsForm);
      onSettingsUpdated(res.settings);
      onNotify("Configurações da loja salvas!");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Erro ao salvar configurações.");
    }
  }

  if (!token) {
    return (
      <div className="container admin-wrap" style={{ maxWidth: 460 }}>
        <div className="admin-card">
          <h1 className="section-title" style={{ fontSize: "2rem" }}>Painel da Loja</h1>
          <p style={{ color: "var(--ink-muted)", fontSize: "0.92rem" }}>
            Entre com a senha administrativa para cadastrar peças, subir fotos, gerenciar pedidos e editar dados da loja.
          </p>
          <form onSubmit={handleLogin} style={{ display: "grid", gap: "0.9rem" }}>
            <label className="field">
              Senha de acesso
              <input
                className="input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha (padrão dev: atelier2026)"
              />
            </label>
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Entrar no painel
              </button>
              <button type="button" className="btn btn-outline" onClick={onExitAdmin}>
                Voltar à vitrine
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container admin-wrap">
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "2.1rem" }}>Gestão da Loja</h1>
          <p className="section-subtitle">Atualize o catálogo, acompanhe pedidos e personalize os textos da vitrine.</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="button" className="btn btn-outline" onClick={onExitAdmin}>
            Ver vitrine
          </button>
          <button type="button" className="btn btn-dark" onClick={handleLogout}>
            <LogOut size={16} /> Sair
          </button>
        </div>
      </div>

      <div className="admin-tabs">
        <button type="button" className={`pill ${tab === "products" ? "active" : ""}`} onClick={() => setTab("products")}>
          Peças ({products.length})
        </button>
        <button type="button" className={`pill ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
          Pedidos ({orders.length})
        </button>
        <button type="button" className={`pill ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>
          Dados da Loja
        </button>
      </div>

      {tab === "products" && (
        <>
          <form className="admin-card" onSubmit={handleSaveProduct}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.55rem" }}>
                {form.id ? `Editando: ${form.name}` : "Cadastrar nova peça"}
              </h2>
              {form.id && (
                <button type="button" className="pill" onClick={() => setForm(EMPTY_FORM)}>
                  Cancelar edição
                </button>
              )}
            </div>

            <div className="admin-form-grid">
              <label className="field">
                Nome da peça *
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex.: Vestido Longo Aurora"
                />
              </label>

              <label className="field">
                Categoria *
                <input
                  className="input"
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Ex.: Vestidos"
                />
              </label>

              <label className="field">
                Preço (R$) *
                <input
                  className="input"
                  required
                  value={form.priceReais}
                  onChange={(e) => setForm({ ...form, priceReais: e.target.value })}
                  placeholder="89.90"
                />
              </label>

              <label className="field">
                Estoque disponível
                <input
                  className="input"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                />
              </label>

              <label className="field">
                Tamanhos (separados por vírgula)
                <input
                  className="input"
                  value={form.sizesText}
                  onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                  placeholder="P, M, G ou 36, 38, 40"
                />
              </label>

              <label className="field">
                Cores (separadas por vírgula)
                <input
                  className="input"
                  value={form.colorsText}
                  onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                  placeholder="Preto, Off-white, Vinho"
                />
              </label>

              <label className="field">
                Etiqueta de destaque (opcional)
                <input
                  className="input"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="Ex.: Novidade, Mais pedida"
                />
              </label>

              <div className="field">
                Fotos da peça
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                  <label className="btn btn-outline" style={{ padding: "0.55rem 1rem", cursor: "pointer" }}>
                    <Upload size={15} />
                    {uploading ? "Enviando..." : "Subir foto"}
                    <input type="file" accept="image/*" hidden onChange={handleUpload} />
                  </label>
                  <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                    {form.images.length} foto(s)
                  </span>
                </div>
                {form.images.length > 0 && (
                  <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginTop: "0.4rem" }}>
                    {form.images.map((url, idx) => (
                      <div key={url + idx} style={{ position: "relative" }}>
                        <img src={url} alt="" style={{ width: 54, height: 68, objectFit: "cover", borderRadius: 8 }} />
                        <button
                          type="button"
                          aria-label="Remover foto"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx)
                            }))
                          }
                          style={{
                            position: "absolute",
                            top: -6,
                            right: -6,
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            background: "var(--ink)",
                            color: "var(--bg)",
                            fontSize: 11
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <label className="field">
              Descrição da peça
              <textarea
                className="textarea"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Tecido, caimento, ocasião de uso..."
              />
            </label>

            <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", alignItems: "center" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.88rem" }}>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Visível na vitrine
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.88rem" }}>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Destacar no topo
              </label>
              <button type="submit" className="btn btn-primary" style={{ marginLeft: "auto" }}>
                <Plus size={16} />
                {form.id ? "Salvar alterações" : "Cadastrar peça"}
              </button>
            </div>
          </form>

          <div className="admin-card" style={{ overflowX: "auto" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Peça</th>
                  <th>Categoria</th>
                  <th>Preço</th>
                  <th>Tamanhos</th>
                  <th>Estoque</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{p.category}</td>
                    <td>{formatBRL(p.priceCents)}</td>
                    <td>{p.sizes.join(", ")}</td>
                    <td>{p.stock}</td>
                    <td>
                      <span className="status-pill">{p.active ? "Ativa" : "Oculta"}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Editar ${p.name}`}
                          onClick={() =>
                            setForm({
                              id: p.id,
                              name: p.name,
                              category: p.category,
                              priceReais: (p.priceCents / 100).toFixed(2),
                              sizesText: p.sizes.join(", "),
                              colorsText: p.colors.join(", "),
                              images: p.images,
                              stock: p.stock,
                              badge: p.badge,
                              description: p.description,
                              active: p.active,
                              featured: p.featured
                            })
                          }
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Excluir ${p.name}`}
                          onClick={() => handleDeleteProduct(p.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "orders" && (
        <div className="admin-card" style={{ overflowX: "auto" }}>
          {orders.length === 0 ? (
            <p style={{ color: "var(--ink-muted)" }}>Nenhum pedido registrado ainda.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Cliente</th>
                  <th>Itens</th>
                  <th>Entrega</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>#{o.code}</strong></td>
                    <td>
                      <div>{o.customerName}</div>
                      <small style={{ color: "var(--ink-muted)" }}>{o.customerPhone}</small>
                    </td>
                    <td>
                      {o.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: "0.82rem" }}>
                          {i.quantity}x {i.name} ({i.size}/{i.color})
                        </div>
                      ))}
                    </td>
                    <td>{o.deliveryMethod}</td>
                    <td><strong>{formatBRL(o.totalCents)}</strong></td>
                    <td>
                      <select
                        className="select"
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o.id, e.target.value as OrderRecord["status"])}
                      >
                        <option value="novo">Novo</option>
                        <option value="confirmado">Confirmado</option>
                        <option value="enviado">Enviado</option>
                        <option value="concluido">Concluído</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "settings" && (
        <form className="admin-card" onSubmit={handleSaveSettings}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.55rem" }}>Identidade e Políticas da Loja</h2>
          <div className="admin-form-grid">
            <label className="field">
              Nome da loja
              <input
                className="input"
                value={settingsForm.store_name}
                onChange={(e) => setSettingsForm({ ...settingsForm, store_name: e.target.value })}
              />
            </label>
            <label className="field">
              Subtítulo / Tagline
              <input
                className="input"
                value={settingsForm.store_tagline}
                onChange={(e) => setSettingsForm({ ...settingsForm, store_tagline: e.target.value })}
              />
            </label>
            <label className="field">
              WhatsApp (com DDI + DDD)
              <input
                className="input"
                value={settingsForm.whatsapp}
                onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
              />
            </label>
            <label className="field">
              Instagram (sem @)
              <input
                className="input"
                value={settingsForm.instagram}
                onChange={(e) => setSettingsForm({ ...settingsForm, instagram: e.target.value })}
              />
            </label>
            <label className="field">
              Endereço / Região
              <input
                className="input"
                value={settingsForm.address}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
              />
            </label>
            <label className="field">
              Horário de atendimento
              <input
                className="input"
                value={settingsForm.hours}
                onChange={(e) => setSettingsForm({ ...settingsForm, hours: e.target.value })}
              />
            </label>
          </div>
          <label className="field">
            Faixa superior de aviso
            <input
              className="input"
              value={settingsForm.announcement}
              onChange={(e) => setSettingsForm({ ...settingsForm, announcement: e.target.value })}
            />
          </label>
          <label className="field">
            Sobre a loja
            <textarea
              className="textarea"
              value={settingsForm.about_text}
              onChange={(e) => setSettingsForm({ ...settingsForm, about_text: e.target.value })}
            />
          </label>
          <label className="field">
            Política de envio e frete
            <textarea
              className="textarea"
              value={settingsForm.shipping_policy}
              onChange={(e) => setSettingsForm({ ...settingsForm, shipping_policy: e.target.value })}
            />
          </label>
          <label className="field">
            Política de trocas
            <textarea
              className="textarea"
              value={settingsForm.exchange_policy}
              onChange={(e) => setSettingsForm({ ...settingsForm, exchange_policy: e.target.value })}
            />
          </label>
          <button type="submit" className="btn btn-primary" style={{ justifySelf: "end" }}>
            <Save size={16} /> Salvar configurações
          </button>
        </form>
      )}
    </div>
  );
}
