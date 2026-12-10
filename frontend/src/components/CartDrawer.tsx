import { useState } from "react";
import { X, Trash2, Minus, Plus, MessageCircle, ArrowLeft } from "lucide-react";
import { createOrder, formatBRL } from "../api";
import type { CartItem, StoreSettings } from "../types";

interface CartDrawerProps {
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onNotify: (msg: string) => void;
}

export function CartDrawer({
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onNotify
}: CartDrawerProps) {
  const [step, setStep] = useState<"bag" | "checkout">("bag");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("Correios / Transportadora");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const totalCents = items.reduce((sum, item) => sum + item.product.priceCents * item.quantity, 0);

  async function handleFinishOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      onNotify("Preencha seu nome e WhatsApp para continuar.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerCity: customerCity.trim(),
        deliveryMethod,
        notes: notes.trim(),
        items: items.map((i) => ({
          productId: i.product.id,
          size: i.size,
          color: i.color,
          quantity: i.quantity
        }))
      });

      const phone = settings.whatsapp.replace(/\D/g, "");
      const lines = items.map(
        (i) =>
          `• ${i.product.name} (${i.size} / ${i.color}) — ${i.quantity}x · ${formatBRL(
            i.product.priceCents * i.quantity
          )}`
      );
      const message = [
        `Olá! Fiz o pedido *#${order.code}* na *${settings.store_name}*:`,
        "",
        ...lines,
        "",
        `Total das peças: *${formatBRL(order.totalCents)}*`,
        `Cliente: ${customerName.trim()}`,
        customerCity.trim() ? `Cidade/Bairro: ${customerCity.trim()}` : null,
        `Entrega: ${deliveryMethod}`,
        notes.trim() ? `Obs.: ${notes.trim()}` : null
      ]
        .filter(Boolean)
        .join("\n");

      onClear();
      onClose();
      onNotify(`Pedido #${order.code} registrado!`);
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Erro ao registrar pedido.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Sacola de compras" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {step === "checkout" && (
              <button className="icon-btn" type="button" aria-label="Voltar à sacola" onClick={() => setStep("bag")}>
                <ArrowLeft size={16} />
              </button>
            )}
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.55rem" }}>
              {step === "bag" ? "Sua sacola" : "Dados do pedido"}
            </h2>
          </div>
          <button className="icon-btn" type="button" aria-label="Fechar sacola" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--ink-muted)" }}>
              <p style={{ marginBottom: "1rem" }}>Sua sacola está vazia.</p>
              <button type="button" className="btn btn-dark" onClick={onClose}>
                Explorar peças
              </button>
            </div>
          ) : step === "bag" ? (
            items.map((item) => (
              <div key={item.key} className="cart-row">
                {item.product.images[0] ? (
                  <img className="cart-thumb" src={item.product.images[0]} alt={item.product.name} />
                ) : (
                  <div className="cart-thumb" style={{ display: "grid", placeItems: "center", fontSize: "0.7rem" }}>
                    Sem foto
                  </div>
                )}

                <div>
                  <strong style={{ fontSize: "0.95rem", display: "block" }}>{item.product.name}</strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                    Tam: {item.size} · Cor: {item.color}
                  </span>
                  <div className="qty-box">
                    <button type="button" aria-label="Diminuir" onClick={() => onUpdateQty(item.key, -1)}>
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{item.quantity}</span>
                    <button type="button" aria-label="Aumentar" onClick={() => onUpdateQty(item.key, 1)}>
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between" }}>
                  <strong style={{ fontSize: "0.92rem" }}>
                    {formatBRL(item.product.priceCents * item.quantity)}
                  </strong>
                  <button
                    type="button"
                    aria-label={`Remover ${item.product.name}`}
                    onClick={() => onRemove(item.key)}
                    style={{ color: "var(--ink-muted)" }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <form id="checkout-form" onSubmit={handleFinishOrder} style={{ display: "grid", gap: "0.9rem" }}>
              <label className="field">
                Seu nome *
                <input
                  className="input"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex.: Mariana Silva"
                />
              </label>
              <label className="field">
                WhatsApp para contato *
                <input
                  className="input"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                />
              </label>
              <label className="field">
                Cidade / Bairro
                <input
                  className="input"
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  placeholder="Ex.: São Paulo — Tatuapé"
                />
              </label>
              <label className="field">
                Forma de entrega
                <select
                  className="select"
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                >
                  <option value="Correios / Transportadora">Correios / Transportadora</option>
                  <option value="Motoboy na região">Motoboy na região</option>
                  <option value="Retirada agendada">Retirada agendada</option>
                </select>
              </label>
              <label className="field">
                Observações (opcional)
                <textarea
                  className="textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="CEP para cálculo de frete ou dúvida sobre medidas..."
                />
              </label>
            </form>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "var(--ink-muted)" }}>Subtotal</span>
              <strong style={{ fontSize: "1.2rem" }}>{formatBRL(totalCents)}</strong>
            </div>

            {step === "bag" ? (
              <button type="button" className="btn btn-primary" onClick={() => setStep("checkout")}>
                Continuar para finalizar
              </button>
            ) : (
              <button type="submit" form="checkout-form" className="btn btn-primary" disabled={submitting}>
                <MessageCircle size={17} />
                {submitting ? "Registrando pedido..." : "Registrar e abrir WhatsApp"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
