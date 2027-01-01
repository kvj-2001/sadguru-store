import React, { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Search,
  X,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Leaf,
  ShieldCheck,
  Sparkles,
  Droplets,
  CheckCircle2,
  Plus,
  Lock,
  ExternalLink,
  Truck,
  User,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import HeroSlideshow from '../components/HeroSlideshow';
import CartDrawer from '../components/CartDrawer';
import ProductModal from '../components/ProductModal';
import { CATEGORY_IMAGES, getCategoryLabel } from '../data/i18n';
import { mergeSiteContent, pickText } from '../data/siteContent';
import { formatINR, getDiscountPercent, getSavingsAmount } from '../utils/format';

const PAGE_SIZE = 24;

export default function StorefrontPage({
  products,
  companies: managedCompanies = [],
  categories: managedCategories = [],
  brands: managedBrands = [],
  settings,
  lang,
  setLang,
  t,
  cart,
  onUpdateQty,
  onClearCart,
  onOpenAdmin,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.show_on_store !== false),
    [products]
  );

  const categories = useMemo(() => {
    const counts = new Map();
    for (const p of visibleProducts) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    const metaByName = new Map(managedCategories.map((c) => [c.name, c]));
    const activeEntries = [];

    for (const catObj of managedCategories) {
      if (catObj.is_active === false) continue;
      const count = counts.get(catObj.name) || 0;
      activeEntries.push([catObj.name, count, catObj]);
    }
    for (const [catName, count] of counts.entries()) {
      if (!metaByName.has(catName)) {
        activeEntries.push([catName, count, null]);
      }
    }
    return activeEntries.sort((a, b) => {
      const ao = a[2]?.sort_order ?? 999;
      const bo = b[2]?.sort_order ?? 999;
      if (ao !== bo) return ao - bo;
      return b[1] - a[1];
    });
  }, [visibleProducts, managedCategories]);

  const companies = useMemo(() => {
    const counts = new Map();
    for (const p of visibleProducts) {
      const comp = p.company || (p.source === 'OTHER' ? 'Other' : 'RCM');
      counts.set(comp, (counts.get(comp) || 0) + 1);
    }
    const metaByName = new Map(managedCompanies.map((c) => [c.name, c]));
    const activeEntries = [];

    for (const co of managedCompanies) {
      if (co.is_active === false) continue;
      activeEntries.push([co.name, counts.get(co.name) || 0, co]);
    }
    for (const [compName, count] of counts.entries()) {
      if (!metaByName.has(compName)) {
        activeEntries.push([compName, count, null]);
      }
    }
    return activeEntries.sort((a, b) => {
      const ao = a[2]?.sort_order ?? 999;
      const bo = b[2]?.sort_order ?? 999;
      if (ao !== bo) return ao - bo;
      return b[1] - a[1];
    });
  }, [visibleProducts, managedCompanies]);

  const brands = useMemo(() => {
    const selComp = companyFilter === 'ALL' ? '' : companyFilter.toLowerCase();
    const set = new Set();
    for (const p of visibleProducts) {
      const pComp = String(p.company || (p.source === 'OTHER' ? 'Other' : 'RCM')).toLowerCase();
      if (selComp && pComp !== selComp) continue;
      if (p.brand) set.add(p.brand);
    }
    for (const b of managedBrands) {
      if (b.is_active === false || !b.name) continue;
      const bComp = String(b.company || (b.source === 'OTHER' ? '' : 'RCM')).toLowerCase();
      if (selComp && bComp !== selComp) continue;
      set.add(b.name);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [visibleProducts, managedBrands, companyFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = visibleProducts.filter((p) => {
      const pComp = p.company || (p.source === 'OTHER' ? 'Other' : 'RCM');
      if (category !== 'ALL' && p.category !== category) return false;
      if (companyFilter !== 'ALL' && pComp !== companyFilter) return false;
      if (brandFilter !== 'ALL' && p.brand !== brandFilter) return false;
      if (featuredOnly && !p.is_featured) return false;
      if (inStockOnly && !p.in_stock) return false;
      if (q) {
        const hay = `${p.name} ${p.name_te || ''} ${pComp} ${p.brand || ''} ${p.category} ${p.sub_category || ''} ${p.sku || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return Number(a.selling_price) - Number(b.selling_price);
      if (sortBy === 'price-desc') return Number(b.selling_price) - Number(a.selling_price);
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'discount') {
        return getDiscountPercent(b.mrp, b.selling_price) - getDiscountPercent(a.mrp, a.selling_price);
      }
      // featured first
      if (Boolean(b.is_featured) !== Boolean(a.is_featured)) return b.is_featured ? 1 : -1;
      return a.name.localeCompare(b.name);
    });
  }, [visibleProducts, search, category, companyFilter, brandFilter, featuredOnly, inStockOnly, sortBy]);

  const shown = filtered.slice(0, visibleCount);
  const cartCount = Object.values(cart).reduce((sum, q) => sum + (q || 0), 0);

  const resetFilters = () => {
    setSearch('');
    setCategory('ALL');
    setCompanyFilter('ALL');
    setBrandFilter('ALL');
    setFeaturedOnly(false);
    setInStockOnly(false);
    setSortBy('featured');
    setVisibleCount(PAGE_SIZE);
  };

  const selectCategory = (cat) => {
    setCategory(cat);
    setVisibleCount(PAGE_SIZE);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const storeName = lang === 'te' ? settings.store_name_te : settings.store_name_en;
  const poweredByRaw = lang === 'te' ? settings.powered_by_te : settings.powered_by_en;
  const poweredBy =
    poweredByRaw && poweredByRaw.trim().toLowerCase() !== String(storeName || '').trim().toLowerCase()
      ? poweredByRaw.trim()
      : '';
  const sc = useMemo(() => mergeSiteContent(settings.site_content), [settings.site_content]);
  const heroBgUrl = sc.hero_image_url || '/images/hero-wellness-store.jpg';
  const announcement = lang === 'te' ? settings.announcement_te : settings.announcement_en;
  const address = lang === 'te' ? settings.address_te : settings.address_en;
  const owner = lang === 'te' ? settings.owner_name_te : settings.owner_name_en;
  const hours = lang === 'te' ? settings.hours_te : settings.hours_en;
  const waNum = String(settings.whatsapp || settings.phone || '919440262688').replace(/\D/g, '');
  const fullWa = waNum.length === 10 ? `91${waNum}` : waNum;
  const waDirectUrl = `https://wa.me/${fullWa}?text=${encodeURIComponent(
    `Namaste! I am contacting ${settings.store_name_en}${settings.powered_by_en ? ` (${settings.powered_by_en})` : ''} from your website.`
  )}`;
  const rawMaps = String(settings.maps_url || '').trim();
  const mapsUrl = /^https?:\/\//i.test(rawMaps)
    ? rawMaps
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        rawMaps || settings.address_en || 'Krishnanagar Main Road Devapuram 2nd Line Near ESI Hospital Guntur 522002'
      )}`;

  const formattedPhone = settings.phone.replace(/^(\d{4})(\d{4})(\d{2})$/, '$1 $2 $3');

  return (
    <div>
      {/* Announcement Ribbon */}
      {announcement && (
        <div className="announcement-bar">
          <div className="announcement-inner">
            {settings.home_delivery_enabled && (
              <span className="announcement-pill">🚚 {t.homeDeliveryPill}</span>
            )}
            <span>{announcement}</span>
          </div>
        </div>
      )}

      {/* Sticky Header */}
      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand-link">
            <BrandLogo size={44} logoUrl={settings.logo_url} />
            <div className="brand-text">
              <span className="brand-title">{storeName}</span>
              <span className="brand-subtitle">{poweredBy}</span>
            </div>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#categories">{t.navCategories}</a>
            <a href="#catalog">{t.navCatalog}</a>
            <a href="#about">{t.navAbout}</a>
            <a href="#contact">{t.navContact}</a>
          </nav>

          <div className="header-actions">
            <div className="lang-toggle" role="group" aria-label="Language toggle">
              <button
                type="button"
                id="lang-en-btn"
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => setLang('en')}
              >
                EN
              </button>
              <button
                type="button"
                id="lang-te-btn"
                className={`lang-btn ${lang === 'te' ? 'active' : ''}`}
                onClick={() => setLang('te')}
              >
                తెలుగు
              </button>
            </div>

            <button
              type="button"
              id="open-cart-btn"
              className="cart-btn"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={18} />
              <span className="cart-label">{t.cart}</span>
              <span className="cart-badge">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className="hero"
        id="top"
        style={{
          backgroundImage: `linear-gradient(100deg, rgba(11, 63, 84, 0.92) 0%, rgba(25, 123, 156, 0.78) 55%, rgba(16, 86, 107, 0.68) 100%), url("${heroBgUrl.replace(/"/g, '%22')}")`,
        }}
      >
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Leaf size={15} />
              {pickText(sc, 'hero_badge', lang)}
            </div>
            <h1>
              {pickText(sc, 'hero_title_1', lang)}{' '}
              <span className="hero-gold">{pickText(sc, 'hero_title_gold', lang)}</span>
              {pickText(sc, 'hero_title_2', lang) ? ` ${pickText(sc, 'hero_title_2', lang)}` : ''}
            </h1>
            {poweredBy && (
              <div className="hero-shop-badge">
                {poweredBy}
              </div>
            )}
            <p className="hero-lead">{pickText(sc, 'hero_subtitle', lang)}</p>

            <div className="hero-ctas">
              <a href="#catalog" className="btn btn-rose">
                {pickText(sc, 'hero_shop_btn', lang)}
              </a>
              <a href={waDirectUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                <MessageCircle size={18} />
                {pickText(sc, 'hero_whatsapp_btn', lang)}
              </a>
            </div>

            <div className="hero-trust-row">
              <div className="hero-stat">
                <strong>{visibleProducts.length}+</strong>
                <span>{t.statProducts}</span>
              </div>
              <div className="hero-stat">
                <strong>{brands.length}+</strong>
                <span>{t.statBrands}</span>
              </div>
              <div className="hero-stat">
                <strong>{pickText(sc, 'hero_stat_delivery_val', lang)}</strong>
                <span>{t.statDelivery}</span>
              </div>
            </div>
          </div>

          <div className="hero-showcase">
            <div className="hero-photo-frame">
              <img
                src={heroBgUrl}
                alt={`${storeName}${poweredBy ? ` — ${poweredBy}` : ''}`}
              />
            </div>
            {sc.hero_card_show && (
              <div className="hero-floating-card">
                <div className="floating-icon">
                  <Truck size={20} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <strong>{pickText(sc, 'hero_card_title', lang)}</strong>
                  <span>{pickText(sc, 'hero_card_sub', lang)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pamphlet Promise Strip */}
      {sc.promise_show && (
        <section className="promise-strip">
          <div className="container promise-grid">
            <div className="promise-item">
              <div className="promise-icon" style={{ background: '#fdf2f4', color: '#dd4765' }}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <h3>{pickText(sc, 'p1_title', lang)}</h3>
                <p>{pickText(sc, 'p1_sub', lang)}</p>
              </div>
            </div>
            <div className="promise-item">
              <div className="promise-icon" style={{ background: '#e8f4f8', color: '#197b9c' }}>
                <Droplets size={20} />
              </div>
              <div>
                <h3>{pickText(sc, 'p2_title', lang)}</h3>
                <p>{pickText(sc, 'p2_sub', lang)}</p>
              </div>
            </div>
            <div className="promise-item">
              <div className="promise-icon" style={{ background: '#fef7e5', color: '#c48300' }}>
                <Sparkles size={20} />
              </div>
              <div>
                <h3>{pickText(sc, 'p3_title', lang)}</h3>
                <p>{pickText(sc, 'p3_sub', lang)}</p>
              </div>
            </div>
            <div className="promise-item">
              <div className="promise-icon" style={{ background: '#eef6e7', color: '#4e9a18' }}>
                <Leaf size={20} />
              </div>
              <div>
                <h3>{pickText(sc, 'p4_title', lang)}</h3>
                <p>{pickText(sc, 'p4_sub', lang)}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Slideshow (Admin-managed, right above Shop by Category) */}
      {sc.slideshow_show && (
        <HeroSlideshow
          slides={sc.slideshow_slides}
          layout={sc.slideshow_layout}
          intervalMs={sc.slideshow_interval_ms}
          autoplay={sc.slideshow_autoplay}
          lang={lang}
        />
      )}

      {/* Categories */}
      <section className="section" id="categories" style={{ paddingBottom: 16 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>{pickText(sc, 'cat_heading', lang)}</h2>
              <p>{pickText(sc, 'cat_sub', lang)}</p>
            </div>
          </div>

          <div className="category-grid">
            <button
              type="button"
              className={`category-card ${category === 'ALL' ? 'active' : ''}`}
              onClick={() => selectCategory('ALL')}
            >
              <div className="category-thumb">
                <img src={heroBgUrl} alt={t.allCategories} />
              </div>
              <div className="category-name">{t.allCategories}</div>
              <div className="category-count">
                {visibleProducts.length} {t.items}
              </div>
            </button>

            {categories.map(([cat, count, catObj]) => (
              <button
                type="button"
                key={cat}
                className={`category-card ${category === cat ? 'active' : ''}`}
                onClick={() => selectCategory(cat)}
              >
                <div className="category-thumb">
                  <img
                    src={catObj?.image_url || CATEGORY_IMAGES[cat] || '/images/cat-grains-atta.jpg'}
                    alt={getCategoryLabel(cat, lang, managedCategories)}
                  />
                </div>
                <div className="category-name">{getCategoryLabel(cat, lang, managedCategories)}</div>
                <div className="category-count">
                  {count} {lang === 'en' && count === 1 ? 'product' : t.items}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Catalog */}
      <section className="section" id="catalog">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>{pickText(sc, 'catalog_heading', lang)}</h2>
              <p>
                {pickText(sc, 'catalog_sub', lang)}
                {settings.price_list_note ? ` • ${settings.price_list_note}` : ''}
              </p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="catalog-toolbar">
            <div className="toolbar-top">
              <div className="search-box">
                <Search size={18} />
                <input
                  id="catalog-search"
                  className="search-input"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder={t.searchPlaceholder}
                />
                {search && (
                  <button type="button" className="clear-search-btn" onClick={() => setSearch('')} aria-label="Clear search">
                    <X size={16} />
                  </button>
                )}
              </div>

              <select
                className="select-input"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by category"
              >
                <option value="ALL">{t.allCategories}</option>
                {categories.map(([cat]) => (
                  <option key={cat} value={cat}>
                    {getCategoryLabel(cat, lang, managedCategories)}
                  </option>
                ))}
              </select>

              <select
                className="select-input"
                value={companyFilter}
                onChange={(e) => {
                  setCompanyFilter(e.target.value);
                  setBrandFilter('ALL');
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by company"
              >
                <option value="ALL">{t.allCompanies}</option>
                {companies.map(([compName, count, compObj]) => (
                  <option key={compName} value={compName}>
                    {lang === 'te' && compObj?.name_te ? compObj.name_te : compName} ({count})
                  </option>
                ))}
              </select>

              <select
                className="select-input"
                value={brandFilter}
                onChange={(e) => {
                  setBrandFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by brand"
                disabled={brands.length === 0}
              >
                <option value="ALL">{t.allBrands}</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                className="select-input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">{t.sortFeatured}</option>
                <option value="price-asc">{t.sortPriceAsc}</option>
                <option value="price-desc">{t.sortPriceDesc}</option>
                <option value="discount">{t.sortDiscount}</option>
                <option value="name-asc">{t.sortNameAsc}</option>
              </select>
            </div>

            <div className="filter-pills">
              <button
                type="button"
                className={`pill-btn ${companyFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => {
                  setCompanyFilter('ALL');
                  setBrandFilter('ALL');
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {t.allCompanies}
              </button>
              {companies.slice(0, 8).map(([compName, , compObj]) => (
                <button
                  type="button"
                  key={compName}
                  className={`pill-btn ${companyFilter === compName ? (compName.toUpperCase() === 'RCM' ? 'active' : 'active-green') : ''}`}
                  onClick={() => {
                    setCompanyFilter(compName);
                    setBrandFilter('ALL');
                    setVisibleCount(PAGE_SIZE);
                  }}
                >
                  {lang === 'te' && compObj?.name_te ? compObj.name_te : compName}
                </button>
              ))}
              <button
                type="button"
                className={`pill-btn ${featuredOnly ? 'active-rose' : ''}`}
                onClick={() => setFeaturedOnly((v) => !v)}
              >
                ★ {t.featuredOnly}
              </button>
              <button
                type="button"
                className={`pill-btn ${inStockOnly ? 'active-green' : ''}`}
                onClick={() => setInStockOnly((v) => !v)}
              >
                ✓ {t.inStockOnly}
              </button>

              {(search || category !== 'ALL' || companyFilter !== 'ALL' || brandFilter !== 'ALL' || featuredOnly || inStockOnly) && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                  <X size={14} /> {t.resetFilters}
                </button>
              )}

              <span className="results-summary">
                {t.showing} {shown.length} {t.of} {filtered.length} {t.items}
              </span>
            </div>
          </div>

          {/* Grid */}
          {shown.length === 0 ? (
            <div className="empty-state">
              <Search size={36} color="#7c8996" />
              <h3>{t.noResultsTitle}</h3>
              <p>{t.noResultsSub}</p>
              <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={resetFilters}>
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {shown.map((product) => {
                  const displayName = lang === 'te' && product.name_te ? product.name_te : product.name;
                  const disc = getDiscountPercent(product.mrp, product.selling_price);
                  const saveAmt = getSavingsAmount(product.mrp, product.selling_price);
                  const qty = cart[product.id] || 0;

                  return (
                    <article className="product-card" key={product.id}>
                      <div className="product-media" onClick={() => setSelectedProduct(product)}>
                        <img
                          src={product.image_url || CATEGORY_IMAGES[product.category] || '/images/cat-grains-atta.jpg'}
                          alt={displayName}
                          loading="lazy"
                        />
                        <div className="badge-row">
                          <span className={`badge ${(product.company || (product.source === 'OTHER' ? 'Other' : 'RCM')).toUpperCase() === 'RCM' ? 'badge-rcm' : 'badge-other'}`}>
                            {product.company || (product.source === 'OTHER' ? t.otherBadge : t.rcmBadge)}
                          </span>
                          {disc > 0 && (
                            <span className="badge badge-save">
                              {disc}% {t.off}
                            </span>
                          )}
                        </div>
                        {!product.in_stock && <div className="badge-oos">{t.outOfStock}</div>}
                      </div>

                      <div className="product-body">
                        <div className="product-meta">
                          <span>{product.brand || product.company || (product.source === 'OTHER' ? 'Healthy Pick' : 'RCM')}</span>
                          {product.pack_size && <span className="product-pack">{product.pack_size}</span>}
                        </div>

                        <h3 className="product-title" onClick={() => setSelectedProduct(product)}>
                          {displayName}
                        </h3>

                        <div className="product-subcat">
                          {product.sub_category || getCategoryLabel(product.category, lang, managedCategories)}
                        </div>

                        {(settings.show_dp_public || settings.show_pv_public) && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                            {settings.show_dp_public && product.dp !== undefined && (
                              <span className="dp-chip">DP {formatINR(product.dp)}</span>
                            )}
                            {settings.show_pv_public && product.pv !== undefined && (
                              <span className="dp-chip" style={{ background: '#fef7e5', color: '#8f5d00' }}>
                                PV {product.pv}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="product-pricing">
                          <div>
                            <span className="price-main">{formatINR(product.selling_price)}</span>
                            {Number(product.mrp) > Number(product.selling_price) && (
                              <span className="price-mrp">{formatINR(product.mrp)}</span>
                            )}
                          </div>
                          {saveAmt > 0 && (
                            <span className="price-save-text">
                              {t.save} {formatINR(saveAmt)}
                            </span>
                          )}
                        </div>

                        {product.in_stock ? (
                          qty > 0 ? (
                            <div className="qty-control">
                              <button className="qty-btn" onClick={() => onUpdateQty(product.id, qty - 1)} aria-label="Decrease quantity">
                                −
                              </button>
                              <span className="qty-val">{qty}</span>
                              <button className="qty-btn" onClick={() => onUpdateQty(product.id, qty + 1)} aria-label="Increase quantity">
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ width: '100%' }}
                              onClick={() => onUpdateQty(product.id, 1)}
                            >
                              <Plus size={16} />
                              {t.addToCart}
                            </button>
                          )
                        ) : (
                          <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%' }} disabled>
                            {t.outOfStock}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {visibleCount < filtered.length && (
                <div className="load-more-wrap">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    {t.loadMore} ({filtered.length - visibleCount} {t.items})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Wellness Transformation Banner */}
      {sc.story_show && (
        <section className="section" id="about" style={{ paddingTop: 12 }}>
          <div className="container">
            <div className="wellness-banner">
              <div>
                <h2>{pickText(sc, 'story_title', lang)}</h2>
                <p>{pickText(sc, 'story_body', lang)}</p>
                <a href={waDirectUrl} target="_blank" rel="noopener noreferrer" className="btn btn-rose">
                  <MessageCircle size={18} />
                  {pickText(sc, 'hero_whatsapp_btn', lang)}
                </a>
              </div>
              <div className="transformation-grid">
                <div className="transform-tile green">
                  <strong>{pickText(sc, 't1_title', lang)}</strong>
                  <span>{pickText(sc, 't1_sub', lang)}</span>
                </div>
                <div className="transform-tile green">
                  <strong>{pickText(sc, 't2_title', lang)}</strong>
                  <span>{pickText(sc, 't2_sub', lang)}</span>
                </div>
                <div className="transform-tile rose">
                  <strong>{pickText(sc, 't3_title', lang)}</strong>
                  <span>{pickText(sc, 't3_sub', lang)}</span>
                </div>
                <div className="transform-tile rose">
                  <strong>{pickText(sc, 't4_title', lang)}</strong>
                  <span>{pickText(sc, 't4_sub', lang)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Contact & RCM Pickup Center Explanation */}
      <section className="section" id="contact">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>{pickText(sc, 'contact_heading', lang)}</h2>
              <p>{pickText(sc, 'contact_sub', lang)}</p>
            </div>
          </div>

          <div className="contact-grid" style={!sc.pickup_show ? { gridTemplateColumns: '1fr' } : undefined}>
            <div className="info-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <BrandLogo size={52} logoUrl={settings.logo_url} />
                <div>
                  <h3 style={{ margin: 0, color: '#0d4a85', fontSize: '1.22rem' }}>{storeName}</h3>
                  {poweredBy && (
                    <div className="shop-name-pill" style={{ marginTop: 4, marginBottom: 4 }}>
                      {poweredBy}
                    </div>
                  )}
                  <div style={{ fontSize: '0.8rem', color: '#197b9c', fontWeight: 600 }}>
                    {lang === 'te' ? settings.tagline_te : settings.tagline_en}
                  </div>
                </div>
              </div>

              <div className="info-list">
                <div className="info-row">
                  <div className="info-icon"><User size={18} /></div>
                  <div>
                    <strong>{t.ownerLabel}</strong>
                    <span>{owner}</span>
                  </div>
                </div>
                <div className="info-row">
                  <div className="info-icon"><Phone size={18} /></div>
                  <div>
                    <strong>{t.phoneLabel}</strong>
                    <a href={`tel:+91${settings.phone.replace(/\D/g, '')}`}>{formattedPhone}</a>
                  </div>
                </div>
                <div className="info-row">
                  <div className="info-icon"><MapPin size={18} /></div>
                  <div>
                    <strong>{t.addressLabel}</strong>
                    <span>{address}</span>
                  </div>
                </div>
                <div className="info-row">
                  <div className="info-icon"><Clock size={18} /></div>
                  <div>
                    <strong>{t.hoursLabel}</strong>
                    <span>{hours}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a href={`tel:+91${settings.phone.replace(/\D/g, '')}`} className="btn btn-primary">
                  <Phone size={17} /> {t.callNow}
                </a>
                <a href={waDirectUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                  <MessageCircle size={17} /> WhatsApp
                </a>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  <ExternalLink size={16} /> {t.getDirections}
                </a>
              </div>
            </div>

            {sc.pickup_show && (
              <div className="pickup-explain-card">
                <div>
                  <h3>{pickText(sc, 'pickup_title', lang)}</h3>
                  <p style={{ fontSize: '0.92rem', color: '#566370', margin: 0 }}>{pickText(sc, 'pickup_body', lang)}</p>
                  <ul className="pickup-points">
                    <li><CheckCircle2 size={18} /><span>{pickText(sc, 'pickup_p1', lang)}</span></li>
                    <li><CheckCircle2 size={18} /><span>{pickText(sc, 'pickup_p2', lang)}</span></li>
                    <li><CheckCircle2 size={18} /><span>{pickText(sc, 'pickup_p3', lang)}</span></li>
                    <li><CheckCircle2 size={18} /><span>{pickText(sc, 'pickup_p4', lang)}</span></li>
                  </ul>
                </div>
                <a href="#catalog" className="btn btn-rose" style={{ alignSelf: 'flex-start' }}>
                  {pickText(sc, 'hero_shop_btn', lang)}
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <BrandLogo size={40} logoUrl={settings.logo_url} />
                <div>
                  <div className="footer-title" style={{ margin: 0 }}>{storeName}</div>
                  {poweredBy && (
                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.82)', fontWeight: 600 }}>
                      {poweredBy}
                    </div>
                  )}
                </div>
              </div>
              <p style={{ fontSize: '0.86rem', margin: 0, maxWidth: 360 }}>
                {lang === 'te' ? settings.tagline_te : settings.tagline_en}
              </p>
            </div>
            <div>
              <div className="footer-title">{t.footerLinks}</div>
              <ul className="footer-links">
                <li><a href="#categories">{t.navCategories}</a></li>
                <li><a href="#catalog">{t.navCatalog}</a></li>
                <li><a href="#about">{t.navAbout}</a></li>
                <li><a href="#contact">{t.navContact}</a></li>
              </ul>
            </div>
            <div>
              <div className="footer-title">{t.footerConnect}</div>
              <ul className="footer-links">
                <li>{owner}</li>
                <li><a href={`tel:+91${settings.phone.replace(/\D/g, '')}`}>📞 {formattedPhone}</a></li>
                <li>{hours}</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {pickText(sc, 'copyright', lang)}</span>
            <button type="button" className="admin-entry-link" style={{ background: 'transparent' }} onClick={onOpenAdmin}>
              <Lock size={13} />
              {t.adminPortal}
            </button>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      <a href={waDirectUrl} target="_blank" rel="noopener noreferrer" className="fab-whatsapp" aria-label="Chat on WhatsApp">
        <MessageCircle size={22} />
        <span>WhatsApp</span>
      </a>

      {/* Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={products}
        settings={settings}
        lang={lang}
        t={t}
        onUpdateQty={onUpdateQty}
        onClear={onClearCart}
      />

      <ProductModal
        product={selectedProduct}
        categories={managedCategories}
        onClose={() => setSelectedProduct(null)}
        settings={settings}
        lang={lang}
        t={t}
        qty={selectedProduct ? cart[selectedProduct.id] || 0 : 0}
        onUpdateQty={onUpdateQty}
      />
    </div>
  );
}
