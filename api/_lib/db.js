import { neon } from '@neondatabase/serverless';

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getSql() {
  if (!hasDatabase()) {
    throw new Error('DATABASE_URL is not configured');
  }
  return neon(process.env.DATABASE_URL);
}

export function mapProductRow(row) {
  return {
    id: Number(row.id),
    sku: row.sku,
    name: row.name,
    name_te: row.name_te || '',
    brand: row.brand || '',
    company: row.company || (String(row.source || 'RCM').toUpperCase() === 'OTHER' ? 'Other' : 'RCM'),
    category: row.category,
    sub_category: row.sub_category || '',
    source: row.source || 'RCM',
    pack_size: row.pack_size || '',
    mrp: Number(row.mrp),
    dp: Number(row.dp),
    selling_price: Number(row.selling_price),
    pv: Number(row.pv || 0),
    planned_from1: row.planned_from1 !== null && row.planned_from1 !== undefined ? Number(row.planned_from1) : null,
    planned_from2: row.planned_from2 !== null && row.planned_from2 !== undefined ? Number(row.planned_from2) : null,
    planned_to: row.planned_to !== null && row.planned_to !== undefined ? Number(row.planned_to) : null,
    image_url: row.image_url || '',
    description: row.description || '',
    in_stock: Boolean(row.in_stock),
    is_featured: Boolean(row.is_featured),
    show_on_store: Boolean(row.show_on_store),
    updated_at: row.updated_at,
  };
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

export const DEFAULT_CATEGORIES = [
  { name: 'Food & Grocery', name_te: 'ఆహారం & కిరాణా', image_url: '/images/cat-grains-atta.jpg', sort_order: 1, description: '', is_active: true },
  { name: 'Health Care', name_te: 'ఆరోగ్యం & పోషణ', image_url: '/images/cat-nutrition.jpg', sort_order: 2, description: '', is_active: true },
  { name: 'Personal Care', name_te: 'వ్యక్తిగత సంరక్షణ', image_url: '/images/cat-personal-care.jpg', sort_order: 3, description: '', is_active: true },
  { name: 'Home Care', name_te: 'ఇంటి సంరక్షణ & పూజ', image_url: '/images/cat-home-care.jpg', sort_order: 4, description: '', is_active: true },
  { name: 'Inner Wear', name_te: 'ఇన్నర్ వేర్', image_url: '/images/cat-apparel-kits.jpg', sort_order: 5, description: '', is_active: true },
  { name: 'Kits', name_te: 'బ్యూటీ & కేర్ కిట్స్', image_url: '/images/cat-beauty-kits.jpg', sort_order: 6, description: '', is_active: true },
  { name: 'Rain Coats', name_te: 'రెయిన్ కోట్స్', image_url: '/images/cat-apparel-kits.jpg', sort_order: 7, description: '', is_active: true },
  { name: 'Luggage & Bags', name_te: 'బ్యాగులు', image_url: '/images/cat-apparel-kits.jpg', sort_order: 8, description: '', is_active: true },
  { name: 'Other Healthy', name_te: 'ఇతర ఆరోగ్య ఉత్పత్తులు', image_url: '/images/cat-ayurvedic.jpg', sort_order: 9, description: '', is_active: true },
];

export function mapCategoryRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    name_te: row.name_te || '',
    description: row.description || '',
    image_url: row.image_url || '',
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(row.is_active),
    product_count: Number(row.product_count ?? 0),
    updated_at: row.updated_at,
  };
}

export const DEFAULT_COMPANIES = [
  { name: 'RCM', name_te: 'RCM', sort_order: 1, description: 'Authorised RCM Pickup Center & Display Wall', logo_url: '', is_active: true },
  { name: 'IMC', name_te: 'IMC', sort_order: 2, description: '', logo_url: '', is_active: true },
  { name: 'Modicare', name_te: 'మోడికేర్', sort_order: 3, description: '', logo_url: '', is_active: true },
  { name: 'Kandishala', name_te: 'కందిశాల', sort_order: 4, description: '', logo_url: '', is_active: true },
  { name: 'Prabhakar Millets', name_te: 'ప్రభాకర్ మిల్లెట్స్', sort_order: 5, description: '', logo_url: '', is_active: true },
];

export function mapCompanyRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    name_te: row.name_te || '',
    description: row.description || '',
    logo_url: row.logo_url || '',
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(row.is_active),
    product_count: Number(row.product_count ?? 0),
    brand_count: Number(row.brand_count ?? 0),
    updated_at: row.updated_at,
  };
}

export function mapBrandRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    name_te: row.name_te || '',
    company: row.company || (row.source === 'OTHER' ? '' : 'RCM'),
    source: row.source === 'OTHER' ? 'OTHER' : 'RCM',
    description: row.description || '',
    logo_url: row.logo_url || '',
    is_active: Boolean(row.is_active),
    product_count: Number(row.product_count ?? 0),
    updated_at: row.updated_at,
  };
}

let metaTablesEnsured = false;

export async function ensureMetaTables(sql) {
  if (metaTablesEnsured) return;
  await sql`
    CREATE TABLE IF NOT EXISTS companies (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(120) UNIQUE NOT NULL,
      name_te VARCHAR(120) DEFAULT '',
      description TEXT DEFAULT '',
      logo_url TEXT DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS categories (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(120) UNIQUE NOT NULL,
      name_te VARCHAR(120) DEFAULT '',
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS brands (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(120) UNIQUE NOT NULL,
      name_te VARCHAR(120) DEFAULT '',
      company VARCHAR(120) NOT NULL DEFAULT 'RCM',
      source VARCHAR(40) NOT NULL DEFAULT 'RCM',
      description TEXT DEFAULT '',
      logo_url TEXT DEFAULT '',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Safe additive column migrations for existing databases
  await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS company VARCHAR(120) NOT NULL DEFAULT 'RCM'`;
  await sql`ALTER TABLE brands ADD COLUMN IF NOT EXISTS company VARCHAR(120) NOT NULL DEFAULT 'RCM'`;

  // Seed starter companies if table is empty
  const [{ compCount }] = await sql`SELECT COUNT(*)::int AS "compCount" FROM companies`;
  if (compCount === 0) {
    for (const c of DEFAULT_COMPANIES) {
      await sql`
        INSERT INTO companies (name, name_te, description, logo_url, sort_order, is_active)
        VALUES (${c.name}, ${c.name_te}, ${c.description}, ${c.logo_url}, ${c.sort_order}, ${c.is_active})
        ON CONFLICT (name) DO NOTHING
      `;
    }
    await sql`
      INSERT INTO companies (name)
      SELECT DISTINCT TRIM(company) FROM products
      WHERE company IS NOT NULL AND TRIM(company) <> ''
      ON CONFLICT (name) DO NOTHING
    `;
  }

  // Seed default categories if table is empty
  const [{ catCount }] = await sql`SELECT COUNT(*)::int AS "catCount" FROM categories`;
  if (catCount === 0) {
    for (const c of DEFAULT_CATEGORIES) {
      await sql`
        INSERT INTO categories (name, name_te, image_url, sort_order, description, is_active)
        VALUES (${c.name}, ${c.name_te}, ${c.image_url}, ${c.sort_order}, ${c.description}, ${c.is_active})
        ON CONFLICT (name) DO NOTHING
      `;
    }
    await sql`
      INSERT INTO categories (name)
      SELECT DISTINCT TRIM(category) FROM products
      WHERE category IS NOT NULL AND TRIM(category) <> ''
      ON CONFLICT (name) DO NOTHING
    `;
  }

  // Seed brands from existing products if table is empty
  const [{ brandCount }] = await sql`SELECT COUNT(*)::int AS "brandCount" FROM brands`;
  if (brandCount === 0) {
    await sql`
      INSERT INTO brands (name, company, source)
      SELECT DISTINCT ON (TRIM(brand))
        TRIM(brand),
        COALESCE(NULLIF(TRIM(company), ''), 'RCM'),
        CASE WHEN UPPER(source) = 'OTHER' THEN 'OTHER' ELSE 'RCM' END
      FROM products
      WHERE brand IS NOT NULL AND TRIM(brand) <> ''
      ORDER BY TRIM(brand), source ASC
      ON CONFLICT (name) DO NOTHING
    `;
  }

  metaTablesEnsured = true;
}

let adminTableEnsured = false;

export async function ensureAdminUsersTable(sql) {
  if (adminTableEnsured) return;
  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id BIGSERIAL PRIMARY KEY,
      username VARCHAR(80) UNIQUE NOT NULL,
      display_name VARCHAR(120) DEFAULT 'Store Admin',
      email VARCHAR(180) DEFAULT '',
      password_hash TEXT NOT NULL,
      role VARCHAR(32) NOT NULL DEFAULT 'admin',
      token_version INTEGER NOT NULL DEFAULT 1,
      last_login_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  // Safe additive column migrations for existing databases
  await sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS email VARCHAR(180) DEFAULT ''`;
  await sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1`;
  await sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ`;
  await sql`ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`;
  adminTableEnsured = true;
}

export function mapAdminUserRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    username: row.username,
    display_name: row.display_name || row.username,
    email: row.email || '',
    role: row.role || 'admin',
    token_version: Number(row.token_version ?? 1),
    last_login_at: row.last_login_at || null,
    created_at: row.created_at || null,
    updated_at: row.updated_at || null,
  };
}

let settingsColumnsEnsured = false;

export async function ensureSettingsColumns(sql) {
  if (settingsColumnsEnsured) return;
  await sql`ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS powered_by_en VARCHAR(200) NOT NULL DEFAULT 'BEST FOOD @ LOW PRICES'`;
  await sql`ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS powered_by_te VARCHAR(200) NOT NULL DEFAULT 'అందుబాటు ధరల్లో నాణ్యమైన నిత్యావసర వస్తువులు'`;
  await sql`ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT ''`;
  await sql`ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS maps_url TEXT DEFAULT ''`;
  await sql`ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS site_content JSONB NOT NULL DEFAULT '{}'::jsonb`;
  settingsColumnsEnsured = true;
}

export function mapSettingsRow(row) {
  if (!row) return { ...DEFAULT_SETTINGS };
  return {
    store_name_en: row.store_name_en || DEFAULT_SETTINGS.store_name_en,
    store_name_te: row.store_name_te || DEFAULT_SETTINGS.store_name_te,
    powered_by_en: row.powered_by_en || DEFAULT_SETTINGS.powered_by_en,
    powered_by_te: row.powered_by_te || DEFAULT_SETTINGS.powered_by_te,
    logo_url: row.logo_url || '',
    tagline_en: row.tagline_en || DEFAULT_SETTINGS.tagline_en,
    tagline_te: row.tagline_te || DEFAULT_SETTINGS.tagline_te,
    owner_name_en: row.owner_name_en || DEFAULT_SETTINGS.owner_name_en,
    owner_name_te: row.owner_name_te || DEFAULT_SETTINGS.owner_name_te,
    phone: row.phone || DEFAULT_SETTINGS.phone,
    whatsapp: row.whatsapp || DEFAULT_SETTINGS.whatsapp,
    address_en: row.address_en || DEFAULT_SETTINGS.address_en,
    address_te: row.address_te || DEFAULT_SETTINGS.address_te,
    maps_url: row.maps_url || '',
    hours_en: row.hours_en || DEFAULT_SETTINGS.hours_en,
    hours_te: row.hours_te || DEFAULT_SETTINGS.hours_te,
    announcement_en: row.announcement_en ?? DEFAULT_SETTINGS.announcement_en,
    announcement_te: row.announcement_te ?? DEFAULT_SETTINGS.announcement_te,
    show_dp_public: Boolean(row.show_dp_public),
    show_pv_public: Boolean(row.show_pv_public),
    default_lang: row.default_lang === 'te' ? 'te' : 'en',
    home_delivery_enabled: Boolean(row.home_delivery_enabled),
    price_list_note: row.price_list_note || DEFAULT_SETTINGS.price_list_note,
    site_content: row.site_content && typeof row.site_content === 'object' ? row.site_content : {},
  };
}
