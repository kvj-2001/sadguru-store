import React, { useState } from 'react';
import { X, Trash2, MessageCircle, ShoppingBag, Home, Store } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function CartDrawer({ open, onClose, cart, products, settings, lang, t, onUpdateQty, onClear }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [orderType, setOrderType] = useState('delivery');

  if (!open) return null;

  const productMap = new Map(products.map((p) => [p.id, p]));
  const items = Object.entries(cart)
    .map(([id, qty]) => {
      const product = productMap.get(Number(id));
      return product && qty > 0 ? { product, qty } : null;
    })
    .filter(Boolean);

  const totalMrp = items.reduce((s, { product, qty }) => s + Number(product.mrp) * qty, 0);
  const totalSell = items.reduce((s, { product, qty }) => s + Number(product.selling_price) * qty, 0);
  const totalSavings = Math.max(0, totalMrp - totalSell);

  const handleOrderWhatsApp = () => {
    const storeName = lang === 'te' ? settings.store_name_te : settings.store_name_en;
    const poweredBy = lang === 'te' ? settings.powered_by_te : settings.powered_by_en;
    const lines = [
      `Namaste! Order for *${storeName}*${poweredBy ? `\n_${poweredBy}_` : ''}`,
      orderType === 'delivery' ? '🚚 *Home Delivery*' : '🏪 *Store Pickup*',
      '',
      ...items.map(
        ({ product, qty }, idx) =>
          `${idx + 1}. ${product.name} (${product.brand || product.company || ''}${product.pack_size ? `, ${product.pack_size}` : ''}) × ${qty} = ${formatINR(
            Number(product.selling_price) * qty
          )}`
      ),
      '',
      `*Total MRP:* ${formatINR(totalMrp)}`,
      `*Total Payable:* ${formatINR(totalSell)}`,
      totalSavings > 0 ? `*You Save:* ${formatINR(totalSavings)}` : '',
      name.trim() ? `\nName: ${name.trim()}` : '',
      phone.trim() ? `Phone: ${phone.trim()}` : '',
      orderType === 'delivery' && area.trim() ? `Address/Area: ${area.trim()}` : '',
    ].filter((l) => l !== '');

    const waNumber = String(settings.whatsapp || settings.phone || '919440262688').replace(/\D/g, '');
    const fullNumber = waNumber.length === 10 ? `91${waNumber}` : waNumber;
    const url = `https://wa.me/${fullNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="backdrop backdrop-drawer" onClick={onClose} role="dialog" aria-modal="true" aria-label={t.cartTitle}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} color="#197b9c" />
            <h3>
              {t.cartTitle} ({items.reduce((s, x) => s + x.qty, 0)})
            </h3>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 24 }}>
              <ShoppingBag size={36} color="#7c8996" />
              <h3>{t.cartEmptyTitle}</h3>
              <p>{t.cartEmptySub}</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={onClose}>
                {t.browseNow}
              </button>
            </div>
          ) : (
            <>
              {items.map(({ product, qty }) => {
                const displayName = lang === 'te' && product.name_te ? product.name_te : product.name;
                return (
                  <div className="cart-item" key={product.id}>
                    <img src={product.image_url || '/images/cat-grains-atta.jpg'} alt={displayName} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.3 }}>{displayName}</div>
                      <div style={{ fontSize: '0.76rem', color: '#566370' }}>
                        {product.company || (product.source === 'OTHER' ? 'Other' : 'RCM')}
                        {product.brand ? ` › ${product.brand}` : ''}
                        {product.pack_size ? ` • ${product.pack_size}` : ''}
                      </div>
                      <div style={{ marginTop: 4, fontWeight: 800, color: '#0d4a85', fontSize: '0.9rem' }}>
                        {formatINR(Number(product.selling_price) * qty)}
                        <span style={{ fontWeight: 500, fontSize: '0.75rem', color: '#7c8996', marginLeft: 6 }}>
                          ({formatINR(product.selling_price)} × {qty})
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <div className="qty-control" style={{ width: 92, padding: 2 }}>
                        <button className="qty-btn" style={{ width: 26, height: 26, fontSize: '0.95rem' }} onClick={() => onUpdateQty(product.id, qty - 1)}>
                          −
                        </button>
                        <span className="qty-val" style={{ fontSize: '0.84rem' }}>{qty}</span>
                        <button className="qty-btn" style={{ width: 26, height: 26, fontSize: '0.95rem' }} onClick={() => onUpdateQty(product.id, qty + 1)}>
                          +
                        </button>
                      </div>
                      <button
                        className="btn-ghost"
                        style={{ border: 'none', padding: 4, color: '#b52440', display: 'flex', alignItems: 'center' }}
                        onClick={() => onUpdateQty(product.id, 0)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="form-field">
                  <label>{t.deliveryNote}</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {settings.home_delivery_enabled && (
                      <button
                        type="button"
                        className={`btn btn-sm ${orderType === 'delivery' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setOrderType('delivery')}
                      >
                        <Home size={15} /> {t.deliveryHome}
                      </button>
                    )}
                    <button
                      type="button"
                      className={`btn btn-sm ${orderType === 'pickup' ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setOrderType('pickup')}
                    >
                      <Store size={15} /> {t.deliveryPickup}
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>{t.customerName}</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ramesh Kumar" />
                </div>
                <div className="form-field">
                  <label>{t.customerPhone}</label>
                  <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98480 XXXXX" inputMode="tel" />
                </div>
                {orderType === 'delivery' && (
                  <div className="form-field">
                    <label>{t.deliveryArea}</label>
                    <textarea className="textarea" rows={2} value={area} onChange={(e) => setArea(e.target.value)} placeholder="Krishnanagar, Devapuram, Guntur..." />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="cart-summary-line">
              <span>{t.subtotalMrp}</span>
              <span style={{ textDecoration: totalSavings > 0 ? 'line-through' : 'none' }}>{formatINR(totalMrp)}</span>
            </div>
            {totalSavings > 0 && (
              <div className="cart-summary-line" style={{ color: '#3b7810', fontWeight: 700 }}>
                <span>{t.totalSavings}</span>
                <span>− {formatINR(totalSavings)}</span>
              </div>
            )}
            <div className="cart-summary-total">
              <span>{t.totalPayable}</span>
              <span>{formatINR(totalSell)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-whatsapp" style={{ width: '100%' }} onClick={handleOrderWhatsApp}>
                <MessageCircle size={18} />
                {t.orderOnWa}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={onClear}>
                {t.clearCart}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
