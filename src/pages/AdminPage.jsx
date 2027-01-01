import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  LogOut,
  Plus,
  Search,
  Edit3,
  Trash2,
  Package,
  Building2,
  Layers,
  Tag,
  Settings,
  Images,
  LayoutTemplate,
  UserCheck,
  Database,
  Download,
  Upload,
  Check,
  Lock,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import AdminProductModal from '../components/AdminProductModal';
import AdminCompanyModal from '../components/AdminCompanyModal';
import AdminCategoryModal from '../components/AdminCategoryModal';
import AdminBrandModal from '../components/AdminBrandModal';
import AdminContentTab from '../components/AdminContentTab';
import AdminSlideshowTab from '../components/AdminSlideshowTab';
import AdminProfileTab from '../components/AdminProfileTab';
import PasswordInput from '../components/PasswordInput';
import { getCategoryLabel, CATEGORY_IMAGES } from '../data/i18n';
import {
  checkAdminSession,
  loginAdmin,
  setupFirstAdmin,
  logoutAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  createCompany,
  updateCompany,
  deleteCompany,
  createCategory,
  updateCategory,
  deleteCategory,
  createBrand,
  updateBrand,
  deleteBrand,
  saveSettings,
  bulkImportProducts,
} from '../lib/api';
import { downloadFile, productsToCsv, compressImageFile } from '../utils/format';

export default function AdminPage({
  products,
  companies: managedCompanies = [],
  categories: managedCategories = [],
  brands: managedBrands = [],
  settings,
  mode,
  lang,
  setLang,
  t,
  onReload,
  onBackToStore,
  showToast,
}) {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [user, setUser] = useState(null);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [setupDisplayName, setSetupDisplayName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('products');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const [editingCompany, setEditingCompany] = useState(null);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [catSearch, setCatSearch] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [showCatModal, setShowCatModal] = useState(false);
  const [brandSearch, setBrandSearch] = useState('');
  const [brandCompanyFilter, setBrandCompanyFilter] = useState('ALL');
  const [editingBrand, setEditingBrand] = useState(null);
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [inlinePrices, setInlinePrices] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(40);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    setVisibleLimit(40);
  }, [search, catFilter, companyFilter]);

  useEffect(() => {
    checkAdminSession(mode).then((res) => {
      const authed = Boolean(res.authenticated);
      setAuthenticated(authed);
      setNeedsSetup(Boolean(res.needsSetup));
      setUser(res.user || null);
      setAuthChecked(true);
      if (authed) {
        onReload({ includeHidden: true });
      }
    });
  }, [mode, onReload]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await loginAdmin(loginUser, loginPass, mode);
      setAuthenticated(true);
      setNeedsSetup(false);
      setUser(res.user);
      setLoginPass('');
      showToast('Signed in successfully!', 'success');
      await onReload({ includeHidden: true });
    } catch (err) {
      if (err.needsSetup) setNeedsSetup(true);
      setLoginError(err.message || 'Invalid credentials');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSetup = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (loginPass.length < 6) {
      setLoginError(t.passwordTooShort);
      return;
    }
    if (loginPass !== setupConfirm) {
      setLoginError(t.passwordMismatch);
      return;
    }
    setLoggingIn(true);
    try {
      const res = await setupFirstAdmin(
        {
          username: loginUser,
          display_name: setupDisplayName || loginUser,
          email: setupEmail,
          password: loginPass,
        },
        mode
      );
      setAuthenticated(true);
      setNeedsSetup(false);
      setUser(res.user);
      setLoginPass('');
      setSetupConfirm('');
      showToast('Admin account created and stored securely in DB!', 'success');
      await onReload({ includeHidden: true });
    } catch (err) {
      setLoginError(err.message || 'Setup failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAuthenticated(false);
    setUser(null);
    await onReload({ includeHidden: false });
  };

  const categories = useMemo(() => {
    const names = new Set([
      ...managedCategories.map((c) => c.name),
      ...products.map((p) => p.category),
    ]);
    return Array.from(names).filter(Boolean).sort();
  }, [managedCategories, products]);

  const productCountsByCat = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    }
    return map;
  }, [products]);

  const productCountsByBrand = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      map.set(p.brand, (map.get(p.brand) || 0) + 1);
    }
    return map;
  }, [products]);

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return managedCategories.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.name_te || ''} ${c.description || ''}`.toLowerCase().includes(q);
    });
  }, [managedCategories, catSearch]);

  const productCountsByCompany = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const comp = p.company || (p.source === 'OTHER' ? 'Other' : 'RCM');
      map.set(comp, (map.get(comp) || 0) + 1);
    }
    return map;
  }, [products]);

  const brandCountsByCompany = useMemo(() => {
    const map = new Map();
    for (const b of managedBrands) {
      const comp = b.company || (b.source === 'OTHER' ? '' : 'RCM');
      if (comp) map.set(comp, (map.get(comp) || 0) + 1);
    }
    return map;
  }, [managedBrands]);

  const companyNames = useMemo(() => {
    const names = new Set([
      ...managedCompanies.map((c) => c.name),
      ...products.map((p) => p.company || (p.source === 'OTHER' ? 'Other' : 'RCM')),
    ]);
    return Array.from(names).filter(Boolean).sort();
  }, [managedCompanies, products]);

  const filteredCompanies = useMemo(() => {
    const q = companySearch.trim().toLowerCase();
    return managedCompanies.filter((co) => {
      if (!q) return true;
      return `${co.name} ${co.name_te || ''} ${co.description || ''}`.toLowerCase().includes(q);
    });
  }, [managedCompanies, companySearch]);

  const filteredBrands = useMemo(() => {
    const q = brandSearch.trim().toLowerCase();
    return managedBrands.filter((b) => {
      const bComp = b.company || (b.source === 'OTHER' ? 'Other' : 'RCM');
      if (brandCompanyFilter !== 'ALL' && bComp !== brandCompanyFilter) return false;
      if (!q) return true;
      return `${b.name} ${b.name_te || ''} ${bComp} ${b.description || ''}`.toLowerCase().includes(q);
    });
  }, [managedBrands, brandSearch, brandCompanyFilter]);

  const stats = useMemo(() => ({
    total: products.length,
    companies: managedCompanies.length,
    oos: products.filter((p) => !p.in_stock).length,
    categories: managedCategories.length,
    brands: managedBrands.length,
  }), [products, managedCompanies, managedCategories, managedBrands]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const comp = p.company || (p.source === 'OTHER' ? 'Other' : 'RCM');
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      if (companyFilter !== 'ALL' && comp !== companyFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.name_te || ''} ${comp} ${p.brand || ''} ${p.sku} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, catFilter, companyFilter]);

  const handleInlineSave = async (product) => {
    const newPrice = inlinePrices[product.id];
    if (newPrice === undefined || newPrice === '') return;
    const numeric = Number(newPrice);
    if (!Number.isFinite(numeric) || numeric < 0) {
      showToast('Enter a valid price', 'error');
      return;
    }
    setSavingId(product.id);
    try {
      await updateProduct(product.id, { selling_price: numeric }, mode);
      setInlinePrices((prev) => {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      });
      await onReload({ includeHidden: true });
      showToast(`${t.saved} (${product.name})`, 'success');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleStock = async (product) => {
    try {
      await updateProduct(product.id, { in_stock: !product.in_stock }, mode);
      await onReload({ includeHidden: true });
      showToast(t.saved, 'success');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const handleSaveModal = async (data) => {
    if (editingProduct?.id) {
      await updateProduct(editingProduct.id, data, mode);
    } else {
      await createProduct(data, mode);
    }
    await onReload({ includeHidden: true });
    showToast(t.saved, 'success');
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`${t.deleteConfirm}\n\n${product.name}`)) return;
    try {
      await deleteProduct(product.id, mode);
      await onReload({ includeHidden: true });
      showToast('Product deleted', 'success');
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleSaveCompany = async (data) => {
    let saved;
    if (editingCompany?.id) {
      saved = await updateCompany(editingCompany.id, data, mode);
    } else {
      saved = await createCompany(data, mode);
    }
    await onReload({ includeHidden: true });
    showToast(t.saved, 'success');
    return saved;
  };

  const handleQuickCreateCompany = async (data) => {
    const created = await createCompany(data, mode);
    await onReload({ includeHidden: true });
    showToast(t.saved, 'success');
    return created;
  };

  const handleToggleCompanyActive = async (co) => {
    try {
      await updateCompany(co.id, { is_active: !co.is_active }, mode);
      await onReload({ includeHidden: true });
      showToast(t.saved, 'success');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const handleDeleteCompany = async (co) => {
    if (!window.confirm(`${t.deleteCompanyConfirm}\n\n${co.name}`)) return;
    try {
      await deleteCompany(co.id, mode);
      await onReload({ includeHidden: true });
      showToast('Company deleted', 'success');
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleSaveCategory = async (data) => {
    let saved;
    if (editingCategory?.id) {
      saved = await updateCategory(editingCategory.id, data, mode);
    } else {
      saved = await createCategory(data, mode);
    }
    await onReload({ includeHidden: true });
    showToast(t.saved, 'success');
    return saved;
  };

  const handleQuickCreateCategory = async (data) => {
    const created = await createCategory(data, mode);
    await onReload({ includeHidden: true });
    showToast(t.saved, 'success');
    return created;
  };

  const handleToggleCategoryActive = async (cat) => {
    try {
      await updateCategory(cat.id, { is_active: !cat.is_active }, mode);
      await onReload({ includeHidden: true });
      showToast(t.saved, 'success');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`${t.deleteCategoryConfirm}\n\n${cat.name}`)) return;
    try {
      await deleteCategory(cat.id, mode);
      await onReload({ includeHidden: true });
      showToast('Category deleted', 'success');
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleSaveBrand = async (data) => {
    let saved;
    if (editingBrand?.id) {
      saved = await updateBrand(editingBrand.id, data, mode);
    } else {
      saved = await createBrand(data, mode);
    }
    await onReload({ includeHidden: true });
    showToast(t.saved, 'success');
    return saved;
  };

  const handleQuickCreateBrand = async (data) => {
    const created = await createBrand(data, mode);
    await onReload({ includeHidden: true });
    showToast(t.saved, 'success');
    return created;
  };

  const handleToggleBrandActive = async (brand) => {
    try {
      await updateBrand(brand.id, { is_active: !brand.is_active }, mode);
      await onReload({ includeHidden: true });
      showToast(t.saved, 'success');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const handleDeleteBrand = async (brand) => {
    if (!window.confirm(`${t.deleteBrandConfirm}\n\n${brand.name}`)) return;
    try {
      await deleteBrand(brand.id, mode);
      await onReload({ includeHidden: true });
      showToast('Brand deleted', 'success');
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSettings(settingsDraft, mode);
      await onReload({ includeHidden: true });
      showToast(t.saved, 'success');
    } catch (err) {
      showToast(err.message || 'Could not save settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('JSON file must contain an array of products.');
      const res = await bulkImportProducts(parsed, mode);
      await onReload({ includeHidden: true });
      showToast(`Imported ${res.upserted} products!`, 'success');
    } catch (err) {
      showToast(err.message || 'Import failed', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="admin-shell">
      {/* Header */}
      <header className="admin-header">
        <div className="container admin-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <BrandLogo size={40} logoUrl={settings.logo_url} />
            <div>
              <div style={{ fontWeight: 800, color: '#0d4a85', lineHeight: 1.15 }}>{t.adminTitle}</div>
              <div style={{ fontSize: '0.75rem', color: '#566370' }}>
                {lang === 'te' ? settings.store_name_te : settings.store_name_en}
                {(lang === 'te' ? settings.powered_by_te : settings.powered_by_en)
                  ? ` — ${lang === 'te' ? settings.powered_by_te : settings.powered_by_en}`
                  : ''}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="lang-toggle" role="group" aria-label="Language toggle">
              <button type="button" className={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')}>EN</button>
              <button type="button" className={`lang-btn ${lang === 'te' ? 'active' : ''}`} onClick={() => setLang('te')}>తెలుగు</button>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={onBackToStore}>
              <ArrowLeft size={15} /> {t.backToStore}
            </button>
            {authenticated && (
              <button type="button" className="btn btn-danger-soft btn-sm" onClick={handleLogout}>
                <LogOut size={15} /> {t.logout}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mode Banner */}
      <div className={`mode-banner ${mode === 'neon' ? 'live' : ''}`}>
        {mode === 'neon' ? `✓ ${t.liveNotice}` : `⚡ ${t.demoNotice}`}
      </div>

      {!authChecked ? (
        <div className="container" style={{ padding: '48px 16px', textAlign: 'center' }}>Loading...</div>
      ) : !authenticated ? (
        <div className="admin-login-wrap">
          {needsSetup ? (
            <form className="admin-login-card" onSubmit={handleSetup}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: '#eef6e7', color: '#4e9a18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserCheck size={22} />
                </div>
                <div>
                  <h2 style={{ margin: 0, color: '#0d4a85' }}>{t.setupHeading}</h2>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#566370' }}>{t.setupSub}</p>
                </div>
              </div>

              {loginError && (
                <div style={{ background: '#fdecef', color: '#b52440', padding: '10px 12px', borderRadius: 8, fontSize: '0.86rem', fontWeight: 600, marginBottom: 14 }}>
                  {loginError}
                </div>
              )}

              <div className="form-field" style={{ marginBottom: 12 }}>
                <label>{t.displayNameLabel}</label>
                <input
                  className="input"
                  autoFocus
                  required
                  value={setupDisplayName}
                  onChange={(e) => setSetupDisplayName(e.target.value)}
                  placeholder="Kuppam Janardhan"
                />
              </div>

              <div className="form-field" style={{ marginBottom: 12 }}>
                <label>{t.usernameLabel}</label>
                <input
                  className="input"
                  required
                  minLength={3}
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="admin"
                />
              </div>

              <div className="form-field" style={{ marginBottom: 12 }}>
                <label>{t.emailLabel}</label>
                <input
                  className="input"
                  type="email"
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  placeholder="owner@example.com"
                />
              </div>

              <div className="form-field" style={{ marginBottom: 12 }}>
                <label>{t.newPasswordLabel}</label>
                <PasswordInput
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <div className="form-field" style={{ marginBottom: 18 }}>
                <label>{t.confirmPasswordLabel}</label>
                <PasswordInput
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={setupConfirm}
                  onChange={(e) => setSetupConfirm(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn btn-green" style={{ width: '100%' }} disabled={loggingIn}>
                {loggingIn ? 'Creating...' : t.setupBtn}
              </button>
            </form>
          ) : (
            <form className="admin-login-card" onSubmit={handleLogin}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: '#e8f4f8', color: '#197b9c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lock size={22} />
                </div>
                <div>
                  <h2 style={{ margin: 0, color: '#0d4a85' }}>{t.loginHeading}</h2>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#566370' }}>{t.loginSub}</p>
                </div>
              </div>

              {loginError && (
                <div style={{ background: '#fdecef', color: '#b52440', padding: '10px 12px', borderRadius: 8, fontSize: '0.86rem', fontWeight: 600, marginBottom: 14 }}>
                  {loginError}
                </div>
              )}

              <div className="form-field" style={{ marginBottom: 14 }}>
                <label>{t.usernameLabel}</label>
                <input
                  className="input"
                  autoFocus
                  required
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="admin"
                />
              </div>

              <div className="form-field" style={{ marginBottom: 18 }}>
                <label>{t.passwordLabel}</label>
                <PasswordInput
                  required
                  autoComplete="current-password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loggingIn}>
                {loggingIn ? 'Signing in...' : t.signInBtn}
              </button>

              {mode !== 'neon' && (
                <p style={{ marginTop: 14, fontSize: '0.78rem', color: '#7c8996', textAlign: 'center' }}>
                  Preview mode: enter any username (3+ chars) and password (4+ chars) to test the dashboard. Live database auth activates once <code>DATABASE_URL</code> and <code>AUTH_SECRET</code> are set on Vercel/Netlify.
                </p>
              )}
            </form>
          )}
        </div>
      ) : (
        <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.55rem', color: '#0d4a85' }}>
                {t.adminTitle}
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#566370' }}>
                {t.adminSub} {user?.username ? `(${user.username})` : ''}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingCompany(null); setShowCompanyModal(true); }}>
                <Building2 size={15} /> {t.addCompany}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingCategory(null); setShowCatModal(true); }}>
                <Layers size={15} /> {t.addCategory}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingBrand(null); setShowBrandModal(true); }}>
                <Tag size={15} /> {t.addBrand}
              </button>
              <button type="button" className="btn btn-rose" onClick={() => { setEditingProduct(null); setShowAddModal(true); }}>
                <Plus size={18} /> {t.addProduct}
              </button>
            </div>
          </div>

          {/* KPI Row */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">{t.kpiTotal}</div>
              <div className="kpi-value">{stats.total}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">{t.kpiCompanies}</div>
              <div className="kpi-value" style={{ color: '#0d4a85' }}>{stats.companies}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">{t.kpiCategories}</div>
              <div className="kpi-value" style={{ color: '#197b9c' }}>{stats.categories}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">{t.kpiBrands}</div>
              <div className="kpi-value" style={{ color: '#4e9a18' }}>{stats.brands}</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="admin-tabs">
            <button type="button" className={`admin-tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
              <Package size={16} /> {t.tabProducts}
            </button>
            <button type="button" className={`admin-tab ${tab === 'companies' ? 'active' : ''}`} onClick={() => setTab('companies')}>
              <Building2 size={16} /> {t.tabCompanies} ({stats.companies})
            </button>
            <button type="button" className={`admin-tab ${tab === 'categories' ? 'active' : ''}`} onClick={() => setTab('categories')}>
              <Layers size={16} /> {t.tabCategories} ({stats.categories})
            </button>
            <button type="button" className={`admin-tab ${tab === 'brands' ? 'active' : ''}`} onClick={() => setTab('brands')}>
              <Tag size={16} /> {t.tabBrands} ({stats.brands})
            </button>
            {(!user?.role || user.role === 'admin') && (
              <>
                <button type="button" className={`admin-tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
                  <Settings size={16} /> {t.tabSettings}
                </button>
                <button type="button" className={`admin-tab ${tab === 'content' ? 'active' : ''}`} onClick={() => setTab('content')}>
                  <LayoutTemplate size={16} /> Page Content
                </button>
                <button type="button" className={`admin-tab ${tab === 'slideshow' ? 'active' : ''}`} onClick={() => setTab('slideshow')}>
                  <Images size={16} /> Slideshow
                </button>
              </>
            )}
            <button type="button" className={`admin-tab ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
              <UserCheck size={16} /> {t.tabProfile}
            </button>
            {(!user?.role || user.role === 'admin') && (
              <button type="button" className={`admin-tab ${tab === 'import' ? 'active' : ''}`} onClick={() => setTab('import')}>
                <Database size={16} /> {t.tabImport}
              </button>
            )}
          </div>

          {/* TAB 1: Products */}
          {tab === 'products' && (
            <div className="admin-panel">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 10 }}>
                <div className="search-box">
                  <Search size={17} />
                  <input
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t.searchAdmin}
                  />
                </div>
                <select className="select-input" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                  <option value="ALL">{t.allCategories}</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{getCategoryLabel(c, lang, managedCategories)}</option>
                  ))}
                </select>
                <select className="select-input" value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)}>
                  <option value="ALL">{t.allCompanies}</option>
                  {companyNames.map((co) => (
                    <option key={co} value={co}>{co}</option>
                  ))}
                </select>
              </div>

              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t.colProduct}</th>
                      <th>{t.colMrp}</th>
                      <th>{t.colDp}</th>
                      <th>{t.colSell}</th>
                      <th>{t.colStock}</th>
                      <th>{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.slice(0, visibleLimit).map((p) => {
                      const draftVal = inlinePrices[p.id] !== undefined ? inlinePrices[p.id] : String(p.selling_price);
                      const isDirty = inlinePrices[p.id] !== undefined && Number(inlinePrices[p.id]) !== Number(p.selling_price);

                      return (
                        <tr key={p.id}>
                          <td>
                            <div className="table-product">
                              <img className="table-thumb" src={p.image_url || '/images/cat-grains-atta.jpg'} alt={p.name} />
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 700, color: '#1c242b' }}>{p.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#566370' }}>
                                  <strong>{p.company || (p.source === 'OTHER' ? 'Other' : 'RCM')}</strong>
                                  {p.brand ? ` › ${p.brand}` : ''} • {p.sku}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>₹{p.mrp}</td>
                          <td style={{ color: '#197b9c', fontWeight: 600 }}>₹{p.dp}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                className="inline-price-input"
                                value={draftVal}
                                onChange={(e) => setInlinePrices((prev) => ({ ...prev, [p.id]: e.target.value }))}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleInlineSave(p); }}
                              />
                              {isDirty && (
                                <button
                                  type="button"
                                  className="btn btn-green btn-sm"
                                  style={{ padding: '6px 9px' }}
                                  disabled={savingId === p.id}
                                  onClick={() => handleInlineSave(p)}
                                  title={t.savePrice}
                                >
                                  <Check size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`toggle-pill ${p.in_stock ? 'on' : 'off'}`}
                              onClick={() => handleToggleStock(p)}
                            >
                              {p.in_stock ? t.formInStock : t.outOfStock}
                            </button>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => { setEditingProduct(p); setShowAddModal(true); }}
                                aria-label={t.editProduct}
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger-soft btn-sm"
                                onClick={() => handleDelete(p)}
                                aria-label="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {visibleLimit < filtered.length && (
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setVisibleLimit((v) => v + 60)}>
                    Show more ({filtered.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB: Companies */}
          {tab === 'companies' && (
            <div className="admin-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                <div>
                  <h2 style={{ margin: '0 0 2px', color: '#0d4a85', fontSize: '1.18rem' }}>{t.tabCompanies}</h2>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: '#566370' }}>{t.companySub}</p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditingCompany(null); setShowCompanyModal(true); }}>
                  <Plus size={16} /> {t.addCompany}
                </button>
              </div>

              <div className="search-box" style={{ maxWidth: 420 }}>
                <Search size={17} />
                <input
                  className="search-input"
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  placeholder={t.searchCompanies}
                />
              </div>

              <div className="table-scroll">
                <table className="admin-table" style={{ minWidth: 680 }}>
                  <thead>
                    <tr>
                      <th>{t.colName}</th>
                      <th>{t.colOrder}</th>
                      <th>{t.tabBrands}</th>
                      <th>{t.colProducts}</th>
                      <th>{t.colStatus}</th>
                      <th>{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCompanies.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: '#7c8996' }}>
                          {t.noCompaniesYet}
                        </td>
                      </tr>
                    ) : (
                      filteredCompanies.map((co) => {
                        const pCount = productCountsByCompany.get(co.name) ?? co.product_count ?? 0;
                        const bCount = brandCountsByCompany.get(co.name) ?? co.brand_count ?? 0;
                        return (
                          <tr key={co.id}>
                            <td>
                              <div className="table-product">
                                {co.logo_url ? (
                                  <img className="table-thumb" src={co.logo_url} alt={co.name} style={{ objectFit: 'contain', padding: 4 }} />
                                ) : (
                                  <div
                                    className="table-thumb"
                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#0d4a85', background: co.name.toUpperCase() === 'RCM' ? '#e8f4f8' : '#eef6e7', fontSize: '0.86rem' }}
                                  >
                                    {co.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 700, color: '#1c242b' }}>{co.name}</div>
                                  {co.name_te && (
                                    <div style={{ fontSize: '0.78rem', color: '#566370' }}>{co.name_te}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>{co.sort_order ?? 0}</td>
                            <td><span className="dp-chip" style={{ background: '#f5f3ee', color: '#566370' }}>{bCount}</span></td>
                            <td><span className="dp-chip">{pCount}</span></td>
                            <td>
                              <button
                                type="button"
                                className={`toggle-pill ${co.is_active ? 'on' : 'off'}`}
                                onClick={() => handleToggleCompanyActive(co)}
                              >
                                {co.is_active ? t.active : t.hidden}
                              </button>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => { setEditingCompany(co); setShowCompanyModal(true); }}
                                  aria-label={t.editCompany}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-soft btn-sm"
                                  onClick={() => handleDeleteCompany(co)}
                                  aria-label="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: Categories */}
          {tab === 'categories' && (
            <div className="admin-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                <div>
                  <h2 style={{ margin: '0 0 2px', color: '#0d4a85', fontSize: '1.18rem' }}>{t.tabCategories}</h2>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: '#566370' }}>{t.categorySub}</p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditingCategory(null); setShowCatModal(true); }}>
                  <Plus size={16} /> {t.addCategory}
                </button>
              </div>

              <div className="search-box" style={{ maxWidth: 420 }}>
                <Search size={17} />
                <input
                  className="search-input"
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder={t.searchCategories}
                />
              </div>

              <div className="table-scroll">
                <table className="admin-table" style={{ minWidth: 640 }}>
                  <thead>
                    <tr>
                      <th>{t.colName}</th>
                      <th>{t.colOrder}</th>
                      <th>{t.colProducts}</th>
                      <th>{t.colStatus}</th>
                      <th>{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCategories.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: '#7c8996' }}>
                          {t.noCategoriesYet}
                        </td>
                      </tr>
                    ) : (
                      filteredCategories.map((cat) => {
                        const count = productCountsByCat.get(cat.name) ?? cat.product_count ?? 0;
                        return (
                          <tr key={cat.id}>
                            <td>
                              <div className="table-product">
                                <img
                                  className="table-thumb"
                                  src={cat.image_url || CATEGORY_IMAGES[cat.name] || '/images/cat-grains-atta.jpg'}
                                  alt={cat.name}
                                />
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 700, color: '#1c242b' }}>{cat.name}</div>
                                  {cat.name_te && (
                                    <div style={{ fontSize: '0.78rem', color: '#566370' }}>{cat.name_te}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>{cat.sort_order ?? 0}</td>
                            <td>
                              <span className="dp-chip">{count}</span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`toggle-pill ${cat.is_active ? 'on' : 'off'}`}
                                onClick={() => handleToggleCategoryActive(cat)}
                              >
                                {cat.is_active ? t.active : t.hidden}
                              </button>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => { setEditingCategory(cat); setShowCatModal(true); }}
                                  aria-label={t.editCategory}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-soft btn-sm"
                                  onClick={() => handleDeleteCategory(cat)}
                                  aria-label="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: Brands */}
          {tab === 'brands' && (
            <div className="admin-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                <div>
                  <h2 style={{ margin: '0 0 2px', color: '#0d4a85', fontSize: '1.18rem' }}>{t.tabBrands}</h2>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: '#566370' }}>{t.brandSub}</p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditingBrand(null); setShowBrandModal(true); }}>
                  <Plus size={16} /> {t.addBrand}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, maxWidth: 620 }}>
                <div className="search-box">
                  <Search size={17} />
                  <input
                    className="search-input"
                    value={brandSearch}
                    onChange={(e) => setBrandSearch(e.target.value)}
                    placeholder={t.searchBrands}
                  />
                </div>
                <select className="select-input" value={brandCompanyFilter} onChange={(e) => setBrandCompanyFilter(e.target.value)}>
                  <option value="ALL">{t.allCompanies}</option>
                  {companyNames.map((co) => (
                    <option key={co} value={co}>{co}</option>
                  ))}
                </select>
              </div>

              <div className="table-scroll">
                <table className="admin-table" style={{ minWidth: 640 }}>
                  <thead>
                    <tr>
                      <th>{t.colName}</th>
                      <th>{t.companyLabel}</th>
                      <th>{t.colProducts}</th>
                      <th>{t.colStatus}</th>
                      <th>{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBrands.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: '#7c8996' }}>
                          {t.noBrandsYet}
                        </td>
                      </tr>
                    ) : (
                      filteredBrands.map((brand) => {
                        const count = productCountsByBrand.get(brand.name) ?? brand.product_count ?? 0;
                        return (
                          <tr key={brand.id}>
                            <td>
                              <div className="table-product">
                                {brand.logo_url ? (
                                  <img
                                    className="table-thumb"
                                    src={brand.logo_url}
                                    alt={brand.name}
                                    style={{ objectFit: 'contain', padding: 4 }}
                                  />
                                ) : (
                                  <div
                                    className="table-thumb"
                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#0d4a85', background: '#e8f4f8', fontSize: '0.88rem' }}
                                  >
                                    {brand.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 700, color: '#1c242b' }}>{brand.name}</div>
                                  {brand.name_te && (
                                    <div style={{ fontSize: '0.78rem', color: '#566370' }}>{brand.name_te}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`badge ${(brand.company || 'RCM').toUpperCase() === 'RCM' ? 'badge-rcm' : 'badge-other'}`}>
                                {brand.company || (brand.source === 'OTHER' ? 'Other' : 'RCM')}
                              </span>
                            </td>
                            <td>
                              <span className="dp-chip">{count}</span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`toggle-pill ${brand.is_active ? 'on' : 'off'}`}
                                onClick={() => handleToggleBrandActive(brand)}
                              >
                                {brand.is_active ? t.active : t.hidden}
                              </button>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => { setEditingBrand(brand); setShowBrandModal(true); }}
                                  aria-label={t.editBrand}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-soft btn-sm"
                                  onClick={() => handleDeleteBrand(brand)}
                                  aria-label="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Store Settings */}
          {tab === 'settings' && (
            <form className="admin-panel" onSubmit={handleSaveSettings}>
              <h2 style={{ margin: '0 0 4px', color: '#0d4a85' }}>{t.settingsHeading}</h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.9rem', color: '#566370' }}>{t.settingsSub}</p>

              <div className="form-grid">
                <div className="form-field full">
                  <label>Store Logo (Sadguru Aarogyaa Niilayam Logo — upload anytime)</label>
                  <div className="image-upload-box">
                    <BrandLogo size={64} logoUrl={settingsDraft.logo_url || ''} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={15} /> {t.uploadPhoto}
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const dataUrl = await compressImageFile(file, 360, 0.85);
                                setSettingsDraft((prev) => ({ ...prev, logo_url: dataUrl }));
                                showToast('Logo ready! Click Save Store Settings to apply.', 'success');
                              } catch (err) {
                                showToast(err.message || 'Could not load logo', 'error');
                              } finally {
                                e.target.value = '';
                              }
                            }}
                          />
                        </label>
                        {settingsDraft.logo_url && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setSettingsDraft({ ...settingsDraft, logo_url: '' })}
                          >
                            Reset to Placeholder
                          </button>
                        )}
                      </div>
                      <input
                        className="input"
                        value={settingsDraft.logo_url?.startsWith('data:') ? '' : settingsDraft.logo_url || ''}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, logo_url: e.target.value })}
                        placeholder={settingsDraft.logo_url?.startsWith('data:') ? 'Uploaded logo attached (enter URL to replace)' : 'Or paste logo image URL (https://...)'}
                      />
                    </div>
                  </div>
                </div>
                <div className="form-field">
                  <label>Main Brand Name (English)</label>
                  <input className="input" value={settingsDraft.store_name_en} onChange={(e) => setSettingsDraft({ ...settingsDraft, store_name_en: e.target.value })} placeholder="Sadguru Aarogyaa Niilayam" />
                </div>
                <div className="form-field">
                  <label>Main Brand Name (Telugu)</label>
                  <input className="input" value={settingsDraft.store_name_te} onChange={(e) => setSettingsDraft({ ...settingsDraft, store_name_te: e.target.value })} placeholder="సద్గురు ఆరోగ్య నిలయం" />
                </div>
                <div className="form-field">
                  <label>Shop Name Highlight (English)</label>
                  <input className="input" value={settingsDraft.powered_by_en || ''} onChange={(e) => setSettingsDraft({ ...settingsDraft, powered_by_en: e.target.value })} placeholder="BEST FOOD @ LOW PRICES" />
                </div>
                <div className="form-field">
                  <label>Shop Name Highlight (Telugu)</label>
                  <input className="input" value={settingsDraft.powered_by_te || ''} onChange={(e) => setSettingsDraft({ ...settingsDraft, powered_by_te: e.target.value })} placeholder="అందుబాటు ధరల్లో నాణ్యమైన నిత్యావసర వస్తువులు" />
                </div>
                <div className="form-field">
                  <label>Phone Number</label>
                  <input className="input" value={settingsDraft.phone} onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>WhatsApp Number (with 91)</label>
                  <input className="input" value={settingsDraft.whatsapp} onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Owner Name (English)</label>
                  <input className="input" value={settingsDraft.owner_name_en} onChange={(e) => setSettingsDraft({ ...settingsDraft, owner_name_en: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Owner Name (Telugu)</label>
                  <input className="input" value={settingsDraft.owner_name_te} onChange={(e) => setSettingsDraft({ ...settingsDraft, owner_name_te: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Address (English)</label>
                  <textarea className="textarea" rows={2} value={settingsDraft.address_en} onChange={(e) => setSettingsDraft({ ...settingsDraft, address_en: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Address (Telugu)</label>
                  <textarea className="textarea" rows={2} value={settingsDraft.address_te} onChange={(e) => setSettingsDraft({ ...settingsDraft, address_te: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={15} color="#dd4765" /> Google Maps Shop Location (Link or Coordinates)
                  </label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      className="input"
                      style={{ flex: 1, minWidth: 240 }}
                      value={settingsDraft.maps_url || ''}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, maps_url: e.target.value })}
                      placeholder="Paste Google Maps share link (https://maps.app.goo.gl/...) or lat,lng (e.g. 16.3067, 80.4365)"
                    />
                    <a
                      className="btn btn-outline btn-sm"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      target="_blank"
                      rel="noopener noreferrer"
                      href={
                        /^https?:\/\//i.test(String(settingsDraft.maps_url || '').trim())
                          ? String(settingsDraft.maps_url).trim()
                          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              String(settingsDraft.maps_url || '').trim() || settingsDraft.address_en || 'Guntur'
                            )}`
                      }
                    >
                      <ExternalLink size={14} /> Test Map Link
                    </a>
                  </div>
                  <span style={{ fontSize: '0.76rem', color: '#566370' }}>
                    Tip: Open your shop in Google Maps → tap <strong>Share</strong> → copy link → paste here. If left blank, the storefront automatically searches using your English Address above.
                  </span>
                </div>
                <div className="form-field">
                  <label>Store Timings / Opening Hours (English)</label>
                  <input
                    className="input"
                    value={settingsDraft.hours_en || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, hours_en: e.target.value })}
                    placeholder="Mon - Sat: 9:00 AM - 9:00 PM | Sun: 9:00 AM - 2:00 PM"
                  />
                </div>
                <div className="form-field">
                  <label>Store Timings / Opening Hours (Telugu)</label>
                  <input
                    className="input"
                    value={settingsDraft.hours_te || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, hours_te: e.target.value })}
                    placeholder="సోమ - శని: ఉదయం 9:00 - రాత్రి 9:00 | ఆది: ఉదయం 9:00 - మధ్యాహ్నం 2:00"
                  />
                </div>
                <div className="form-field">
                  <label>Footer / Contact Tagline (English)</label>
                  <input
                    className="input"
                    value={settingsDraft.tagline_en || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline_en: e.target.value })}
                    placeholder="RCM Wonder World Quick — Transforming Lives with the Power of Values"
                  />
                </div>
                <div className="form-field">
                  <label>Footer / Contact Tagline (Telugu)</label>
                  <input
                    className="input"
                    value={settingsDraft.tagline_te || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline_te: e.target.value })}
                    placeholder="ఆనందం | ఆరోగ్యం | ఆదాయం — అమ్మకాలు కాదు నమ్మకాలు"
                  />
                </div>
                <div className="form-field full">
                  <label>Top Announcement Ribbon (English)</label>
                  <input className="input" value={settingsDraft.announcement_en} onChange={(e) => setSettingsDraft({ ...settingsDraft, announcement_en: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Top Announcement Ribbon (Telugu)</label>
                  <input className="input" value={settingsDraft.announcement_te} onChange={(e) => setSettingsDraft({ ...settingsDraft, announcement_te: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Price List Note</label>
                  <input className="input" value={settingsDraft.price_list_note} onChange={(e) => setSettingsDraft({ ...settingsDraft, price_list_note: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Default Language for Visitors</label>
                  <select className="input" value={settingsDraft.default_lang} onChange={(e) => setSettingsDraft({ ...settingsDraft, default_lang: e.target.value })}>
                    <option value="en">English</option>
                    <option value="te">తెలుగు (Telugu)</option>
                  </select>
                </div>

                <div className="form-field full">
                  <div className="checkbox-row" style={{ flexDirection: 'column', gap: 10 }}>
                    <label className="checkbox-label">
                      <input type="checkbox" checked={Boolean(settingsDraft.show_dp_public)} onChange={(e) => setSettingsDraft({ ...settingsDraft, show_dp_public: e.target.checked })} />
                      {t.showDpPublic}
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" checked={Boolean(settingsDraft.show_pv_public)} onChange={(e) => setSettingsDraft({ ...settingsDraft, show_pv_public: e.target.checked })} />
                      {t.showPvPublic}
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" checked={Boolean(settingsDraft.home_delivery_enabled)} onChange={(e) => setSettingsDraft({ ...settingsDraft, home_delivery_enabled: e.target.checked })} />
                      {t.homeDeliveryToggle}
                    </label>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 20 }}>
                <button type="submit" className="btn btn-primary" disabled={savingSettings}>
                  {savingSettings ? 'Saving...' : t.saveSettingsBtn}
                </button>
              </div>
            </form>
          )}

          {/* TAB: Page Content (Edit any homepage section & shop photo) */}
          {tab === 'content' && (
            <AdminContentTab
              settings={settings}
              onSaveContent={async (site_content) => {
                await saveSettings({ ...settings, site_content }, mode);
                await onReload({ includeHidden: true });
              }}
              showToast={showToast}
            />
          )}

          {/* TAB: Slideshow */}
          {tab === 'slideshow' && (
            <AdminSlideshowTab
              settings={settings}
              onSaveContent={async (site_content) => {
                await saveSettings({ ...settings, site_content }, mode);
                await onReload({ includeHidden: true });
              }}
              showToast={showToast}
            />
          )}

          {/* TAB: Profile & Security */}
          {tab === 'profile' && (
            <AdminProfileTab
              mode={mode}
              user={user}
              onUserUpdated={(updated) => setUser(updated)}
              t={t}
              showToast={showToast}
            />
          )}

          {/* TAB 3: SQL / CSV Tools */}
          {tab === 'import' && (
            <div className="admin-panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <h2 style={{ margin: '0 0 6px', color: '#0d4a85' }}>{t.importHeading}</h2>
                <p style={{ margin: 0, fontSize: '0.92rem', color: '#566370' }}>{t.downloadSqlNote}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => downloadFile(productsToCsv(products), 'sadguru-products-backup.csv', 'text/csv;charset=utf-8')}
                >
                  <Download size={17} /> {t.exportCsv}
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => downloadFile(JSON.stringify(products, null, 2), 'sadguru-products-backup.json', 'application/json')}
                >
                  <Download size={17} /> {t.exportJson}
                </button>

                <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  <Upload size={17} /> {t.importJsonBtn}
                  <input type="file" accept="application/json" onChange={handleImportJson} hidden />
                </label>
              </div>

              <div style={{ background: '#e8f4f8', border: '1px solid rgba(25,123,156,0.2)', borderRadius: 12, padding: 16, fontSize: '0.88rem', lineHeight: 1.6 }}>
                <strong style={{ color: '#0d4a85', display: 'block', marginBottom: 6 }}>Quick Neon PostgreSQL Setup Checklist:</strong>
                1. Create a free database at <strong>neon.tech</strong> and open its <strong>SQL Editor</strong>.<br />
                2. Paste and run <code>db/neon_setup.sql</code> — creates tables and inserts all 323 RCM products in one click.<br />
                3. Add these environment variables in <strong>Vercel</strong> or <strong>Netlify</strong>:<br />
                &nbsp;&nbsp;&nbsp;• <code>DATABASE_URL</code> (your Neon pooled <code>postgresql://...</code> connection string)<br />
                &nbsp;&nbsp;&nbsp;• <code>AUTH_SECRET</code> (any long random string — no <code>ADMIN_PASSWORD</code> needed in env!)<br />
                4. Redeploy once, open <code>/admin</code>, and create your first admin account — your password is stored scrypt-hashed in Neon DB and can be updated anytime in <strong>Profile &amp; Security</strong>!
              </div>
            </div>
          )}
        </main>
      )}

      {showAddModal && (
        <AdminProductModal
          product={editingProduct}
          companies={managedCompanies}
          categories={managedCategories}
          brands={managedBrands}
          onQuickCreateCompany={handleQuickCreateCompany}
          onQuickCreateCategory={handleQuickCreateCategory}
          onQuickCreateBrand={handleQuickCreateBrand}
          onClose={() => { setShowAddModal(false); setEditingProduct(null); }}
          onSave={handleSaveModal}
          t={t}
          showToast={showToast}
        />
      )}

      {showCompanyModal && (
        <AdminCompanyModal
          company={editingCompany}
          defaultOrder={managedCompanies.length + 1}
          onClose={() => { setShowCompanyModal(false); setEditingCompany(null); }}
          onSave={handleSaveCompany}
          t={t}
          showToast={showToast}
        />
      )}

      {showCatModal && (
        <AdminCategoryModal
          category={editingCategory}
          defaultOrder={managedCategories.length + 1}
          onClose={() => { setShowCatModal(false); setEditingCategory(null); }}
          onSave={handleSaveCategory}
          t={t}
          showToast={showToast}
        />
      )}

      {showBrandModal && (
        <AdminBrandModal
          brand={editingBrand}
          companies={managedCompanies}
          onClose={() => { setShowBrandModal(false); setEditingBrand(null); }}
          onSave={handleSaveBrand}
          t={t}
          showToast={showToast}
        />
      )}
    </div>
  );
}
