import initialProducts from '../data/initialProducts.json';
import { CATEGORY_IMAGES, CATEGORY_LABELS } from '../data/i18n';

const LS_PRODUCTS = 'san_local_products_v1';
const LS_SETTINGS = 'san_local_settings_v1';
const LS_CATEGORIES = 'san_local_categories_v1';
const LS_BRANDS = 'san_local_brands_v1';
const LS_COMPANIES = 'san_local_companies_v1';
const LS_ADMINS = 'san_local_admins_v1';
const LS_TOKEN = 'san_admin_token';

const DEFAULT_COMPANY_SEED = [
  { id: 1, name: 'RCM', name_te: 'RCM', description: 'Authorised RCM Pickup Center & Display Wall', logo_url: '', sort_order: 1, is_active: true },
  { id: 2, name: 'IMC', name_te: 'IMC', description: '', logo_url: '', sort_order: 2, is_active: true },
  { id: 3, name: 'Modicare', name_te: 'మోడికేర్', description: '', logo_url: '', sort_order: 3, is_active: true },
  { id: 4, name: 'Kandishala', name_te: 'కందిశాల', description: '', logo_url: '', sort_order: 4, is_active: true },
  { id: 5, name: 'Prabhakar Millets', name_te: 'ప్రభాకర్ మిల్లెట్స్', description: '', logo_url: '', sort_order: 5, is_active: true },
];

function buildDefaultCompanies(products = initialProducts) {
  const byName = new Map(DEFAULT_COMPANY_SEED.map((c) => [c.name, { ...c }]));
  let nextId = DEFAULT_COMPANY_SEED.length + 1;
  for (const p of products) {
    const comp = String(p.company || (String(p.source || 'RCM').toUpperCase() === 'OTHER' ? 'Other' : 'RCM')).trim();
    if (comp && !byName.has(comp)) {
      byName.set(comp, {
        id: nextId++,
        name: comp,
        name_te: '',
        description: '',
        logo_url: '',
        sort_order: nextId,
        is_active: true,
      });
    }
  }
  return Array.from(byName.values()).sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
}

function getLocalCompanies(products = getLocalProducts(), brands = getLocalBrands(products)) {
  let list = null;
  try {
    const raw = localStorage.getItem(LS_COMPANIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
    }
  } catch {
    // ignore
  }
  const base = list ?? buildDefaultCompanies(products);
  const pCounts = new Map();
  for (const p of products) {
    const c = String(p.company || (String(p.source || 'RCM').toUpperCase() === 'OTHER' ? 'Other' : 'RCM')).trim();
    if (c) pCounts.set(c, (pCounts.get(c) || 0) + 1);
  }
  const bCounts = new Map();
  for (const b of brands) {
    const c = String(b.company || (b.source === 'OTHER' ? '' : 'RCM')).trim();
    if (c) bCounts.set(c, (bCounts.get(c) || 0) + 1);
  }
  return base.map((co) => ({
    ...co,
    product_count: pCounts.get(co.name) || 0,
    brand_count: bCounts.get(co.name) || 0,
  }));
}

function saveLocalCompanies(companies) {
  try {
    localStorage.setItem(LS_COMPANIES, JSON.stringify(companies.map(({ product_count, brand_count, ...rest }) => rest)));
  } catch {
    // ignore
  }
}

function getLocalAdmins() {
  try {
    const raw = localStorage.getItem(LS_ADMINS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [
    {
      id: 1,
      username: 'admin',
      display_name: 'Store Owner (Preview)',
      email: '',
      role: 'admin',
      last_login_at: null,
      created_at: new Date().toISOString(),
    },
  ];
}

function saveLocalAdmins(admins) {
  try {
    localStorage.setItem(LS_ADMINS, JSON.stringify(admins));
  } catch {
    // ignore
  }
}

function buildDefaultCategories(products = initialProducts) {
  const byName = new Map();
  let order = 1;
  for (const [name, labels] of Object.entries(CATEGORY_LABELS)) {
    byName.set(name, {
      id: order,
      name,
      name_te: labels.te || '',
      description: '',
      image_url: CATEGORY_IMAGES[name] || '/images/cat-grains-atta.jpg',
      sort_order: order,
      is_active: true,
    });
    order++;
  }
  for (const p of products) {
    const cat = String(p.category || '').trim();
    if (cat && !byName.has(cat)) {
      byName.set(cat, {
        id: order,
        name: cat,
        name_te: '',
        description: '',
        image_url: '/images/cat-grains-atta.jpg',
        sort_order: order,
        is_active: true,
      });
      order++;
    }
  }
  return Array.from(byName.values());
}

function buildDefaultBrands(products = initialProducts) {
  const byName = new Map();
  let nextId = 1;
  for (const p of products) {
    const name = String(p.brand || '').trim();
    if (name && !byName.has(name)) {
      const source = String(p.source || 'RCM').toUpperCase() === 'OTHER' ? 'OTHER' : 'RCM';
      const company = String(p.company || (source === 'OTHER' ? 'Other' : 'RCM')).trim();
      byName.set(name, {
        id: nextId++,
        name,
        name_te: '',
        company,
        source,
        description: '',
        logo_url: '',
        is_active: true,
      });
    }
  }
  return Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function withCounts(list, products, field) {
  const counts = new Map();
  for (const p of products) {
    const val = String(p[field] || '').trim();
    if (val) counts.set(val, (counts.get(val) || 0) + 1);
  }
  return list.map((item) => ({ ...item, product_count: counts.get(item.name) || 0 }));
}

function getLocalCategories(products = getLocalProducts()) {
  try {
    const raw = localStorage.getItem(LS_CATEGORIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return withCounts(parsed, products, 'category');
    }
  } catch {
    // ignore corrupt localStorage
  }
  return withCounts(buildDefaultCategories(products), products, 'category');
}

function saveLocalCategories(categories) {
  try {
    localStorage.setItem(LS_CATEGORIES, JSON.stringify(categories.map(({ product_count, ...rest }) => rest)));
  } catch {
    // localStorage quota exceeded
  }
}

function getLocalBrands(products = getLocalProducts()) {
  try {
    const raw = localStorage.getItem(LS_BRANDS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return withCounts(parsed, products, 'brand');
    }
  } catch {
    // ignore corrupt localStorage
  }
  return withCounts(buildDefaultBrands(products), products, 'brand');
}

function saveLocalBrands(brands) {
  try {
    localStorage.setItem(LS_BRANDS, JSON.stringify(brands.map(({ product_count, ...rest }) => rest)));
  } catch {
    // localStorage quota exceeded
  }
}

export const DEFAULT_SETTINGS = {
  store_name_en: 'Sadguru Aarogyaa Niilayam',
  store_name_te: 'సద్గురు ఆరోగ్య నిలయం',
  powered_by_en: 'BEST FOOD @ LOW PRICES',
  powered_by_te: 'అందుబాటు ధరల్లో నాణ్యమైన నిత్యావసర వస్తువులు',
  logo_url: '',
  tagline_en: 'RCM Wonder World Quick — Transforming Lives with the Power of Values',
  tagline_te: 'ఆనందం | ఆరోగ్యం | ఆదాయం — అమ్మకాలు కాదు నమ్మకాలు',
  owner_name_en: 'Kuppam Janardhana',
  owner_name_te: 'కుప్పం జనార్ధన',
  phone: '9440262688',
  whatsapp: '919440262688',
  address_en: 'Near ESI Hospital, Devapuram Second Line, Krishna Nagar Main Road, Guntur - 522002, Andhra Pradesh',
  address_te: 'ESI ఆసుపత్రి దగ్గర, దేవాపురం సెకండ్ లైన్, కృష్ణనగర్ మెయిన్‌రోడ్, గుంటూరు - 522002, ఆంధ్రప్రదేశ్',
  maps_url: '',
  hours_en: 'Mon - Sat: 9:00 AM - 9:00 PM | Sun: 9:00 AM - 2:00 PM',
  hours_te: 'సోమ - శని: ఉదయం 9:00 - రాత్రి 9:00 | ఆది: ఉదయం 9:00 - మధ్యాహ్నం 2:00',
  announcement_en: 'Home Delivery Available in Guntur! Call or WhatsApp 9440 2626 88 to order.',
  announcement_te: 'గుంటూరులో హోమ్ డెలివరీ అందుబాటులో ఉంది! ఆర్డర్ కోసం 9440 2626 88 కు కాల్ లేదా వాట్సాప్ చేయండి.',
  show_dp_public: false,
  show_pv_public: false,
  default_lang: 'en',
  home_delivery_enabled: true,
  price_list_note: 'Updated 1-Dec-2026',
  site_content: {},
};

function authHeaders() {
  const token = localStorage.getItem(LS_TOKEN);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getLocalProducts() {
  try {
    const raw = localStorage.getItem(LS_PRODUCTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({
          ...p,
          company: p.company || (String(p.source || 'RCM').toUpperCase() === 'OTHER' ? 'Other' : 'RCM'),
        }));
      }
    }
  } catch {
    // ignore corrupt localStorage
  }
  return initialProducts.map((p) => ({
    ...p,
    company: p.company || (String(p.source || 'RCM').toUpperCase() === 'OTHER' ? 'Other' : 'RCM'),
  }));
}

function saveLocalProducts(products) {
  try {
    localStorage.setItem(LS_PRODUCTS, JSON.stringify(products));
  } catch {
    // localStorage quota exceeded
  }
}

function getLocalSettings() {
  try {
    const raw = localStorage.getItem(LS_SETTINGS);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS };
}

export async function fetchStoreData({ includeHidden = false } = {}) {
  try {
    const qs = includeHidden ? '?includeHidden=true' : '';
    const metaQs = includeHidden ? '?includeInactive=true' : '';
    const [pRes, sRes, coRes, cRes, bRes] = await Promise.all([
      fetch(`/api/products${qs}`, {
        headers: authHeaders(),
        credentials: 'include',
      }),
      fetch('/api/settings'),
      fetch(`/api/companies${metaQs}`, {
        headers: authHeaders(),
        credentials: 'include',
      }).catch(() => null),
      fetch(`/api/categories${metaQs}`, {
        headers: authHeaders(),
        credentials: 'include',
      }).catch(() => null),
      fetch(`/api/brands${metaQs}`, {
        headers: authHeaders(),
        credentials: 'include',
      }).catch(() => null),
    ]);
    const pJsonOk = pRes.ok && (pRes.headers.get('content-type') || '').includes('application/json');
    const sJsonOk = sRes.ok && (sRes.headers.get('content-type') || '').includes('application/json');
    if (pJsonOk && sJsonOk) {
      const pJson = await pRes.json();
      const sJson = await sRes.json();
      if (pJson.mode === 'neon') {
        const loadedProducts = (pJson.products || []).map((p) => ({
          ...p,
          company: p.company || (String(p.source || 'RCM').toUpperCase() === 'OTHER' ? 'Other' : 'RCM'),
        }));
        let loadedCompanies = null;
        let loadedCategories = null;
        let loadedBrands = null;

        if (coRes && coRes.ok && (coRes.headers.get('content-type') || '').includes('application/json')) {
          const coJson = await coRes.json();
          if (coJson.mode === 'neon' && Array.isArray(coJson.companies)) {
            loadedCompanies = coJson.companies;
          }
        }
        if (cRes && cRes.ok && (cRes.headers.get('content-type') || '').includes('application/json')) {
          const cJson = await cRes.json();
          if (cJson.mode === 'neon' && Array.isArray(cJson.categories)) {
            loadedCategories = cJson.categories;
          }
        }
        if (bRes && bRes.ok && (bRes.headers.get('content-type') || '').includes('application/json')) {
          const bJson = await bRes.json();
          if (bJson.mode === 'neon' && Array.isArray(bJson.brands)) {
            loadedBrands = bJson.brands;
          }
        }

        const finalBrands = loadedBrands ?? withCounts(buildDefaultBrands(loadedProducts), loadedProducts, 'brand');
        return {
          mode: 'neon',
          products: loadedProducts,
          settings: { ...DEFAULT_SETTINGS, ...(sJson.settings || {}) },
          companies: loadedCompanies ?? withCounts(buildDefaultCompanies(loadedProducts), loadedProducts, 'company'),
          categories: loadedCategories ?? withCounts(buildDefaultCategories(loadedProducts), loadedProducts, 'category'),
          brands: finalBrands,
        };
      }
    }
  } catch {
    // Vite dev server without serverless APIs — fall back gracefully to local catalog
  }
  const localProducts = getLocalProducts();
  const localBrands = getLocalBrands(localProducts);
  return {
    mode: 'local',
    products: localProducts,
    settings: getLocalSettings(),
    companies: getLocalCompanies(localProducts, localBrands),
    categories: getLocalCategories(localProducts),
    brands: localBrands,
  };
}

export async function checkAdminSession(mode = 'neon') {
  if (mode === 'local') {
    const localAuthed = sessionStorage.getItem('san_local_admin') === '1';
    const admins = getLocalAdmins();
    return {
      authenticated: localAuthed,
      databaseConnected: false,
      needsSetup: false,
      user: localAuthed ? admins[0] : null,
    };
  }
  try {
    const res = await fetch('/api/auth/me', { headers: authHeaders(), credentials: 'include' });
    if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
      return await res.json();
    }
  } catch {
    // local fallback
  }
  const localAuthed = sessionStorage.getItem('san_local_admin') === '1';
  const admins = getLocalAdmins();
  return {
    authenticated: localAuthed,
    databaseConnected: false,
    needsSetup: false,
    user: localAuthed ? admins[0] : null,
  };
}

export async function loginAdmin(username, password, mode = 'neon') {
  if (mode === 'neon') {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Server auth endpoint unavailable.');
    }
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.error || 'Login failed');
      err.needsSetup = Boolean(data.needsSetup);
      throw err;
    }
    if (data.token) localStorage.setItem(LS_TOKEN, data.token);
    return { ok: true, mode: 'neon', user: data.user };
  }
  // Local preview mode (only when DATABASE_URL is not connected)
  if (username.trim().length >= 3 && password.trim().length >= 4) {
    sessionStorage.setItem('san_local_admin', '1');
    const admins = getLocalAdmins();
    return {
      ok: true,
      mode: 'local',
      user: admins[0] || { id: 1, username: username.trim(), display_name: 'Store Owner (Preview)', role: 'admin' },
    };
  }
  throw new Error('Please enter a valid username and password (4+ characters).');
}

export async function setupFirstAdmin({ username, display_name, email, password }, mode = 'neon') {
  if (mode === 'neon') {
    const res = await fetch('/api/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, display_name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Setup failed');
    if (data.token) localStorage.setItem(LS_TOKEN, data.token);
    return { ok: true, user: data.user };
  }
  const created = {
    id: 1,
    username: username.trim(),
    display_name: (display_name || username).trim(),
    email: (email || '').trim(),
    role: 'admin',
    created_at: new Date().toISOString(),
  };
  saveLocalAdmins([created]);
  sessionStorage.setItem('san_local_admin', '1');
  return { ok: true, user: created };
}

export async function fetchAdminProfile(mode = 'neon') {
  if (mode === 'neon') {
    const res = await fetch('/api/auth/profile', {
      headers: authHeaders(),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load profile');
    return data;
  }
  const admins = getLocalAdmins();
  return { ok: true, profile: admins[0], admins };
}

export async function updateAdminProfile(patch, mode = 'neon') {
  if (mode === 'neon') {
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update profile');
    if (data.token) localStorage.setItem(LS_TOKEN, data.token);
    return data.user;
  }
  const admins = getLocalAdmins();
  const updated = {
    ...admins[0],
    username: String(patch.username ?? admins[0].username).trim(),
    display_name: String(patch.display_name ?? admins[0].display_name).trim(),
    email: String(patch.email ?? admins[0].email ?? '').trim(),
    updated_at: new Date().toISOString(),
  };
  saveLocalAdmins([updated, ...admins.slice(1)]);
  return updated;
}

export async function changeAdminPassword({ current_password, new_password, target_id }, mode = 'neon') {
  if (mode === 'neon') {
    const res = await fetch('/api/auth/password', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify({ current_password, new_password, target_id }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update password');
    if (data.token) localStorage.setItem(LS_TOKEN, data.token);
    return data;
  }
  if (!new_password || new_password.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }
  return { ok: true, message: 'Password updated in preview mode.' };
}

export async function createAdminAccount(payload, mode = 'neon') {
  if (mode === 'neon') {
    const res = await fetch('/api/auth/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create admin account');
    return data.admin;
  }
  const admins = getLocalAdmins();
  const nextId = admins.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  const created = {
    id: nextId,
    username: payload.username.trim(),
    display_name: (payload.display_name || payload.username).trim(),
    email: (payload.email || '').trim(),
    role: payload.role === 'staff' ? 'staff' : 'admin',
    created_at: new Date().toISOString(),
  };
  saveLocalAdmins([...admins, created]);
  return created;
}

export async function deleteAdminAccount(id, mode = 'neon') {
  if (mode === 'neon') {
    const res = await fetch(`/api/auth/profile?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete admin account');
    return true;
  }
  const admins = getLocalAdmins();
  if (admins.length <= 1) throw new Error('Cannot delete the last remaining admin account.');
  saveLocalAdmins(admins.filter((a) => Number(a.id) !== Number(id)));
  return true;
}

export async function logoutAdmin() {
  localStorage.removeItem(LS_TOKEN);
  sessionStorage.removeItem('san_local_admin');
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  } catch {
    // ignore
  }
}

export async function createProduct(product, mode) {
  if (mode === 'neon') {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify(product),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to add product');
    return data.product;
  }
  const list = getLocalProducts();
  const nextId = list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  const created = {
    ...product,
    id: nextId,
    sku: product.sku?.trim() || `CUSTOM-${nextId}`,
    updated_at: new Date().toISOString(),
  };
  saveLocalProducts([created, ...list]);
  return created;
}

export async function updateProduct(id, patch, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update product');
    return data.product;
  }
  const list = getLocalProducts();
  let updated = null;
  const next = list.map((p) => {
    if (Number(p.id) === Number(id)) {
      updated = { ...p, ...patch, id: p.id, updated_at: new Date().toISOString() };
      return updated;
    }
    return p;
  });
  saveLocalProducts(next);
  return updated;
}

export async function deleteProduct(id, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete product');
    return true;
  }
  const next = getLocalProducts().filter((p) => Number(p.id) !== Number(id));
  saveLocalProducts(next);
  return true;
}

export async function bulkImportProducts(products, mode) {
  if (mode === 'neon') {
    const res = await fetch('/api/products/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify({ products }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Bulk import failed');
    return data;
  }
  const existing = getLocalProducts();
  const bySku = new Map(existing.map((p) => [p.sku, p]));
  let maxId = existing.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0);
  for (const item of products) {
    const sku = item.sku || `IMP-${++maxId}`;
    if (bySku.has(sku)) {
      bySku.set(sku, { ...bySku.get(sku), ...item, sku });
    } else {
      bySku.set(sku, { ...item, id: ++maxId, sku });
    }
  }
  const merged = Array.from(bySku.values());
  saveLocalProducts(merged);
  return { ok: true, upserted: products.length };
}

export async function saveSettings(settings, mode) {
  if (mode === 'neon') {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save settings');
    return data.settings;
  }
  const merged = { ...getLocalSettings(), ...settings };
  localStorage.setItem(LS_SETTINGS, JSON.stringify(merged));
  return merged;
}

export async function createCategory(category, mode) {
  if (mode === 'neon') {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify(category),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create category');
    return data.category;
  }
  const list = getLocalCategories();
  const cleanName = String(category.name || '').trim();
  if (!cleanName) throw new Error('Category name is required');
  if (list.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new Error('A category with this name already exists');
  }
  const nextId = list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  const created = {
    id: nextId,
    name: cleanName,
    name_te: String(category.name_te || '').trim(),
    description: String(category.description || '').trim(),
    image_url: String(category.image_url || '/images/cat-grains-atta.jpg').trim(),
    sort_order: Number.isFinite(Number(category.sort_order)) ? Number(category.sort_order) : list.length + 1,
    is_active: category.is_active !== undefined ? Boolean(category.is_active) : true,
    product_count: 0,
    updated_at: new Date().toISOString(),
  };
  saveLocalCategories([...list, created]);
  return created;
}

export async function updateCategory(id, patch, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update category');
    return data.category;
  }
  const list = getLocalCategories();
  const existing = list.find((c) => Number(c.id) === Number(id));
  if (!existing) throw new Error('Category not found');
  const nextName = patch.name !== undefined ? String(patch.name).trim() : existing.name;
  if (!nextName) throw new Error('Category name is required');
  if (list.some((c) => Number(c.id) !== Number(id) && c.name.toLowerCase() === nextName.toLowerCase())) {
    throw new Error('Another category already uses this name');
  }
  const updated = {
    ...existing,
    ...patch,
    id: existing.id,
    name: nextName,
    sort_order: patch.sort_order !== undefined ? Number(patch.sort_order) || 0 : existing.sort_order,
    updated_at: new Date().toISOString(),
  };
  saveLocalCategories(list.map((c) => (Number(c.id) === Number(id) ? updated : c)));
  if (existing.name !== nextName) {
    const products = getLocalProducts().map((p) => (p.category === existing.name ? { ...p, category: nextName } : p));
    saveLocalProducts(products);
  }
  return updated;
}

export async function deleteCategory(id, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete category');
    return true;
  }
  const products = getLocalProducts();
  const list = getLocalCategories(products);
  const existing = list.find((c) => Number(c.id) === Number(id));
  if (!existing) throw new Error('Category not found');
  const usedCount = products.filter((p) => p.category === existing.name).length;
  if (usedCount > 0) {
    throw new Error(`Cannot delete "${existing.name}" because ${usedCount} product(s) still use it. Move or delete those products first.`);
  }
  saveLocalCategories(list.filter((c) => Number(c.id) !== Number(id)));
  return true;
}

export async function createCompany(company, mode) {
  if (mode === 'neon') {
    const res = await fetch('/api/companies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify(company),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create company');
    return data.company;
  }
  const list = getLocalCompanies();
  const cleanName = String(company.name || '').trim();
  if (!cleanName) throw new Error('Company name is required');
  if (list.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new Error('A company with this name already exists');
  }
  const nextId = list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  const created = {
    id: nextId,
    name: cleanName,
    name_te: String(company.name_te || '').trim(),
    description: String(company.description || '').trim(),
    logo_url: String(company.logo_url || '').trim(),
    sort_order: Number.isFinite(Number(company.sort_order)) ? Number(company.sort_order) : list.length + 1,
    is_active: company.is_active !== undefined ? Boolean(company.is_active) : true,
    product_count: 0,
    brand_count: 0,
    updated_at: new Date().toISOString(),
  };
  saveLocalCompanies([...list, created]);
  return created;
}

export async function updateCompany(id, patch, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/companies?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update company');
    return data.company;
  }
  const products = getLocalProducts();
  const brands = getLocalBrands(products);
  const list = getLocalCompanies(products, brands);
  const existing = list.find((c) => Number(c.id) === Number(id));
  if (!existing) throw new Error('Company not found');
  const nextName = patch.name !== undefined ? String(patch.name).trim() : existing.name;
  if (!nextName) throw new Error('Company name is required');
  if (list.some((c) => Number(c.id) !== Number(id) && c.name.toLowerCase() === nextName.toLowerCase())) {
    throw new Error('Another company already uses this name');
  }
  const updated = {
    ...existing,
    ...patch,
    id: existing.id,
    name: nextName,
    sort_order: patch.sort_order !== undefined ? Number(patch.sort_order) || 0 : existing.sort_order,
    updated_at: new Date().toISOString(),
  };
  saveLocalCompanies(list.map((c) => (Number(c.id) === Number(id) ? updated : c)));
  if (existing.name !== nextName) {
    const nextSource = nextName.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER';
    saveLocalProducts(products.map((p) => (p.company === existing.name ? { ...p, company: nextName, source: nextSource } : p)));
    saveLocalBrands(brands.map((b) => (b.company === existing.name ? { ...b, company: nextName, source: nextSource } : b)));
  }
  return updated;
}

export async function deleteCompany(id, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/companies?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete company');
    return true;
  }
  const products = getLocalProducts();
  const list = getLocalCompanies(products);
  const existing = list.find((c) => Number(c.id) === Number(id));
  if (!existing) throw new Error('Company not found');
  const usedCount = products.filter((p) => p.company === existing.name).length;
  if (usedCount > 0) {
    throw new Error(`Cannot delete "${existing.name}" because ${usedCount} product(s) still use it. Move or delete those products first.`);
  }
  saveLocalCompanies(list.filter((c) => Number(c.id) !== Number(id)));
  return true;
}

export async function createBrand(brand, mode) {
  if (mode === 'neon') {
    const res = await fetch('/api/brands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify(brand),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create brand');
    return data.brand;
  }
  const list = getLocalBrands();
  const cleanName = String(brand.name || '').trim();
  if (!cleanName) throw new Error('Brand name is required');
  if (list.some((b) => b.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new Error('A brand with this name already exists');
  }
  const nextId = list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  const rawCompany = String(brand.company || '').trim();
  const company = rawCompany || (String(brand.source || 'RCM').toUpperCase() === 'OTHER' ? 'Other' : 'RCM');
  const source = company.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER';
  const created = {
    id: nextId,
    name: cleanName,
    name_te: String(brand.name_te || '').trim(),
    company,
    source,
    description: String(brand.description || '').trim(),
    logo_url: String(brand.logo_url || '').trim(),
    is_active: brand.is_active !== undefined ? Boolean(brand.is_active) : true,
    product_count: 0,
    updated_at: new Date().toISOString(),
  };
  saveLocalBrands([...list, created].sort((a, b) => a.name.localeCompare(b.name)));
  return created;
}

export async function updateBrand(id, patch, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/brands?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: 'include',
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update brand');
    return data.brand;
  }
  const list = getLocalBrands();
  const existing = list.find((b) => Number(b.id) === Number(id));
  if (!existing) throw new Error('Brand not found');
  const nextName = patch.name !== undefined ? String(patch.name).trim() : existing.name;
  if (!nextName) throw new Error('Brand name is required');
  if (list.some((b) => Number(b.id) !== Number(id) && b.name.toLowerCase() === nextName.toLowerCase())) {
    throw new Error('Another brand already uses this name');
  }
  const nextCompany = String(patch.company ?? existing.company ?? 'RCM').trim() || 'RCM';
  const updated = {
    ...existing,
    ...patch,
    id: existing.id,
    name: nextName,
    company: nextCompany,
    source: nextCompany.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER',
    updated_at: new Date().toISOString(),
  };
  saveLocalBrands(list.map((b) => (Number(b.id) === Number(id) ? updated : b)).sort((a, b) => a.name.localeCompare(b.name)));
  if (existing.name !== nextName) {
    const products = getLocalProducts().map((p) => (p.brand === existing.name ? { ...p, brand: nextName } : p));
    saveLocalProducts(products);
  }
  return updated;
}

export async function deleteBrand(id, mode) {
  if (mode === 'neon') {
    const res = await fetch(`/api/brands?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete brand');
    return true;
  }
  const products = getLocalProducts();
  const list = getLocalBrands(products);
  const existing = list.find((b) => Number(b.id) === Number(id));
  if (!existing) throw new Error('Brand not found');
  const usedCount = products.filter((p) => p.brand === existing.name).length;
  if (usedCount > 0) {
    throw new Error(`Cannot delete "${existing.name}" because ${usedCount} product(s) still use it. Move or delete those products first.`);
  }
  saveLocalBrands(list.filter((b) => Number(b.id) !== Number(id)));
  return true;
}
