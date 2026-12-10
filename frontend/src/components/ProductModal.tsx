import { useState } from "react";
import { X, Plus, Minus, ShoppingBag } from "lucide-react";
import { formatBRL } from "../api";
import type { Product } from "../types";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAdd: (product: Product, size: string, color: string, quantity: number) => void;
}

export function ProductModal({ product, onClose, onAdd }: ProductModalProps) {
  const [size, setSize] = useState(product.sizes[0] || "Único");
  const [color, setColor] = useState(product.colors[0] || "Padrão");
  const [quantity, setQuantity] = useState(1);
  const [photoIndex, setPhotoIndex] = useState(0);

  const photos = product.images;
  const activePhoto = photos[photoIndex];

  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-label={product.name} onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" type="button" aria-label="Fechar detalhes" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="modal-media">
          {activePhoto ? (
            <img src={activePhoto} alt={product.name} />
          ) : (
            <div className="product-placeholder" style={{ minHeight: 360 }}>
              <span>{product.category}</span>
              <strong>{product.name}</strong>
              <small>Adicione fotos reais no painel admin</small>
            </div>
          )}

          {photos.length > 1 && (
            <div className="modal-thumbs">
              {photos.map((url, idx) => (
                <button
                  key={url + idx}
                  type="button"
                  className={`modal-thumb ${idx === photoIndex ? "active" : ""}`}
                  onClick={() => setPhotoIndex(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                >
                  <img src={url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-details">
          <div>
            <p className="product-category">{product.category}</p>
            <h2 className="section-title" style={{ fontSize: "1.9rem" }}>{product.name}</h2>
            <p className="product-price" style={{ fontSize: "1.35rem", marginTop: "0.35rem" }}>
              {formatBRL(product.priceCents)}
            </p>
          </div>

          {product.description && (
            <p style={{ color: "var(--ink-muted)", fontSize: "0.94rem" }}>{product.description}</p>
          )}

          {product.sizes.length > 0 && (
            <div>
              <p className="field" style={{ marginBottom: "0.45rem" }}>Tamanho</p>
              <div className="chip-group">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`choice-chip ${size === s ? "selected" : ""}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors.length > 0 && (
            <div>
              <p className="field" style={{ marginBottom: "0.45rem" }}>Cor</p>
              <div className="chip-group">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`choice-chip ${color === c ? "selected" : ""}`}
                    onClick={() => setColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <div className="qty-box" aria-label="Quantidade">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus size={14} />
              </button>
              <span style={{ minWidth: 24, textAlign: "center", fontWeight: 600 }}>{quantity}</span>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
              >
                <Plus size={14} />
              </button>
            </div>
            <span style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
              {product.stock > 0 ? `${product.stock} disponíveis` : "Sob consulta"}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onAdd(product, size, color, quantity);
              onClose();
            }}
          >
            <ShoppingBag size={17} />
            Adicionar à sacola · {formatBRL(product.priceCents * quantity)}
          </button>
        </div>
      </div>
    </div>
  );
}
