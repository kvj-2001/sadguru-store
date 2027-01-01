import React, { useCallback, useEffect, useState } from 'react';
import { T } from './data/i18n';
import { DEFAULT_SETTINGS, fetchStoreData } from './lib/api';
import StorefrontPage from './pages/StorefrontPage';
import AdminPage from './pages/AdminPage';
import BrandLogo from './components/BrandLogo';

const LS_LANG = 'san_lang';
const LS_CART = 'san_cart_v1';
const LS_LOGO_CACHE = 'san_cached_logo_url';

function isAdminPath() {
  return window.location.pathname.replace(/\/+$/, '').startsWith('/admin');
}

export default function App() {
  const [route, setRoute] = useState(() => (isAdminPath() ? 'admin' : 'store'));
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem(LS_LANG);
    return saved === 'te' || saved === 'en' ? saved : 'en';
  });
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [settings, setSettings] = useState(() => {
    try {
      const cachedLogo = localStorage.getItem(LS_LOGO_CACHE) || '';
      return cachedLogo ? { ...DEFAULT_SETTINGS, logo_url: cachedLogo } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [mode, setMode] = useState('local');
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(LS_CART);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2600 ? null : prev));
    }, 2700);
  }, []);

  const setLang = (next) => {
    setLangState(next);
    localStorage.setItem(LS_LANG, next);
  };

  useEffect(() => {
    document.body.classList.toggle('lang-te', lang === 'te');
    document.documentElement.lang = lang;
  }, [lang]);

  // Keep browser tab icon (favicon) & page title synced with uploaded shop logo (circular mask!)
  useEffect(() => {
    const rawHref = settings.logo_url && settings.logo_url.trim() ? settings.logo_url.trim() : '/favicon.svg';

    const applyIcon = (href, type = '') => {
      let iconLink = document.querySelector("link[rel='icon']");
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.href = href;
      if (type) iconLink.type = type;
      else iconLink.removeAttribute('type');

      let touchLink = document.querySelector("link[rel='apple-touch-icon']");
      if (!touchLink) {
        touchLink = document.createElement('link');
        touchLink.rel = 'apple-touch-icon';
        document.head.appendChild(touchLink);
      }
      touchLink.href = href;
    };

    let cancelled = false;

    if (rawHref.endsWith('.svg')) {
      applyIcon(rawHref, 'image/svg+xml');
    } else {
      // Crop uploaded logo into a crisp circle with transparent corners for the browser tab
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        try {
          const size = 128;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, size, size);
          ctx.save();
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, size, size);
          // Cover-fit inside the circle
          const scale = Math.max(size / img.width, size / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
          ctx.restore();
          applyIcon(canvas.toDataURL('image/png'), 'image/png');
        } catch {
          applyIcon(rawHref);
        }
      };
      img.onerror = () => {
        if (!cancelled) applyIcon(rawHref);
      };
      img.src = rawHref;
    }

    if (settings.store_name_en) {
      const sub = settings.powered_by_en ? ` | ${settings.powered_by_en}` : '';
      document.title = `${settings.store_name_en}${sub}`;
    }

    return () => {
      cancelled = true;
    };
  }, [settings.logo_url, settings.store_name_en, settings.powered_by_en]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_CART, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const loadData = useCallback(async ({ includeHidden = false } = {}) => {
    try {
      const data = await fetchStoreData({ includeHidden });
      setProducts(data.products);
      setCompanies(data.companies || []);
      setCategories(data.categories || []);
      setBrands(data.brands || []);
      setSettings(data.settings);
      setMode(data.mode);
      try {
        if (data.settings?.logo_url) {
          localStorage.setItem(LS_LOGO_CACHE, data.settings.logo_url);
        } else {
          localStorage.removeItem(LS_LOGO_CACHE);
        }
      } catch {
        // ignore storage quota errors
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData({ includeHidden: isAdminPath() });
    const onPop = () => setRoute(isAdminPath() ? 'admin' : 'store');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [loadData]);

  const navigate = (target) => {
    const path = target === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const t = T[lang] || T.en;

  const handleUpdateQty = (productId, nextQty) => {
    setCart((prev) => {
      const copy = { ...prev };
      const wasZero = !copy[productId];
      if (nextQty <= 0) {
        delete copy[productId];
      } else {
        copy[productId] = nextQty;
        if (wasZero) showToast(t.addedToast, 'success');
      }
      return copy;
    });
  };

  const handleClearCart = () => setCart({});

  if (loading) {
    return (
      <div className="splash-loader" role="status" aria-label="Loading">
        <div className="splash-ring-wrap">
          <div className="splash-ring" aria-hidden="true" />
          <div className="splash-logo">
            <BrandLogo size={76} logoUrl={settings.logo_url} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {route === 'admin' ? (
        <AdminPage
          products={products}
          companies={companies}
          categories={categories}
          brands={brands}
          settings={settings}
          mode={mode}
          lang={lang}
          setLang={setLang}
          t={t}
          onReload={loadData}
          onBackToStore={() => navigate('store')}
          showToast={showToast}
        />
      ) : (
        <StorefrontPage
          products={products}
          companies={companies}
          categories={categories}
          brands={brands}
          settings={settings}
          lang={lang}
          setLang={setLang}
          t={t}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onClearCart={handleClearCart}
          onOpenAdmin={() => navigate('admin')}
        />
      )}

      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>{toast.message}</div>
        </div>
      )}
    </>
  );
}
