import React from 'react';
import { X, MessageCircle, CheckCircle2, Plus } from 'lucide-react';
import { formatINR, getDiscountPercent, getSavingsAmount } from '../utils/format';
import { getCategoryLabel } from '../data/i18n';

export default function ProductModal({ product, categories = [], onClose, settings, lang, t, qty, onUpdateQty }) {
  if (!product) return null;

  const displayName = lang === 'te' && product.name_te ? product.name_te : product.name;
  const disc = getDiscountPercent(product.mrp, product.selling_price);
  const saveAmt = getSavingsAmount(product.mrp, product.selling_price);
  const waNum = String(settings.whatsapp || settings.phone || '919440262688').replace(/\D/g, '');
  const fullWa = waNum.length === 10 ? `91${waNum}` : waNum;
  const productCompany = product.company || (product.source === 'OTHER' ? 'Other' : 'RCM');
  const waUrl = `https://wa.me/${fullWa}?text=${encodeURIComponent(
    `Namaste! I would like to know more / order:\n*${product.name}* (${productCompany}${product.brand ? ` › ${product.brand}` : ''}${product.pack_size ? `, ${product.pack_size}` : ''})\nPrice: ${formatINR(product.selling_price)}`
  )}`;

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={displayName}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={`badge ${productCompany.toUpperCase() === 'RCM' ? 'badge-rcm' : 'badge-other'}`}>
              {productCompany}
            </span>
            {product.brand && (
              <span style={{ fontSize: '0.82rem', color: '#566370', fontWeight: 700 }}>{product.brand}</span>
            )}
          </div>
          <button className="icon-close" onClick={onClose} aria-label={t.quickViewClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="quickview-grid">
            <div className="quickview-image">
              <img src={product.image_url || '/images/cat-grains-atta.jpg'} alt={displayName} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <h2 style={{ margin: '0 0 8px', color: '#0d4a85', fontSize: '1.35rem', lineHeight: 1.25 }}>
                {displayName}
              </h2>
              {lang === 'te' && product.name_te && (
                <div style={{ fontSize: '0.85rem', color: '#7c8996', marginBottom: 8 }}>{product.name}</div>
              )}

              <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, margin: '8px 0 6px' }}>
                <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0d4a85' }}>
                  {formatINR(product.selling_price)}
                </span>
                {Number(product.mrp) > Number(product.selling_price) && (
                  <>
                    <span style={{ fontSize: '1rem', color: '#7c8996', textDecoration: 'line-through' }}>
                      {t.mrp} {formatINR(product.mrp)}
                    </span>
                    <span className="badge badge-save">
                      {disc}% {t.off}
                    </span>
                  </>
                )}
              </div>

              {saveAmt > 0 && (
                <div style={{ fontSize: '0.86rem', color: '#3b7810', fontWeight: 700, marginBottom: 12 }}>
                  {t.save} {formatINR(saveAmt)}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                {settings.show_dp_public && product.dp !== undefined && (
                  <span className="dp-chip">
                    {t.dpLabel}: {formatINR(product.dp)}
                  </span>
                )}
                {settings.show_pv_public && product.pv !== undefined && (
                  <span className="dp-chip" style={{ background: '#fef7e5', color: '#8f5d00' }}>
                    {t.pvLabel}: {product.pv}
                  </span>
                )}
              </div>

              <p style={{ fontSize: '0.92rem', color: '#566370', margin: '0 0 16px' }}>
                {product.description}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '12px 0', borderTop: '1px solid #e6e2da', borderBottom: '1px solid #e6e2da', fontSize: '0.84rem', marginBottom: 16 }}>
                <div>
                  <span style={{ color: '#7c8996', display: 'block' }}>{t.categoryLabel}</span>
                  <strong>{getCategoryLabel(product.category, lang, categories)}</strong>
                </div>
                <div>
                  <span style={{ color: '#7c8996', display: 'block' }}>{t.companyLabel}</span>
                  <strong>{productCompany}</strong>
                </div>
                {product.brand && (
                  <div>
                    <span style={{ color: '#7c8996', display: 'block' }}>{t.brandLabel}</span>
                    <strong>{product.brand}</strong>
                  </div>
                )}
                {product.pack_size && (
                  <div>
                    <span style={{ color: '#7c8996', display: 'block' }}>{t.packLabel}</span>
                    <strong>{product.pack_size}</strong>
                  </div>
                )}
                <div>
                  <span style={{ color: '#7c8996', display: 'block' }}>{t.availability}</span>
                  <strong style={{ color: product.in_stock ? '#3b7810' : '#b52440', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={14} />
                    {product.in_stock ? t.available : t.outOfStock}
                  </strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
                {product.in_stock ? (
                  qty > 0 ? (
                    <div className="qty-control">
                      <button className="qty-btn" onClick={() => onUpdateQty(product.id, qty - 1)}>−</button>
                      <span className="qty-val">{qty}</span>
                      <button className="qty-btn" onClick={() => onUpdateQty(product.id, qty + 1)}>+</button>
                    </div>
                  ) : (
                    <button className="btn btn-primary" onClick={() => onUpdateQty(product.id, 1)}>
                      <Plus size={18} /> {t.addToCart}
                    </button>
                  )
                ) : (
                  <button className="btn btn-outline" disabled>{t.outOfStock}</button>
                )}

                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                  <MessageCircle size={18} />
                  {t.inquireWa}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
