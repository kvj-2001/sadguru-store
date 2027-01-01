-- =====================================================================
-- Sadguru Aarogyaa Niilayam — Neon PostgreSQL Schema
-- Run this once in your Neon SQL Editor (or run db/neon_setup.sql)
-- =====================================================================

CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  sku VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  name_te VARCHAR(255) DEFAULT '',
  brand VARCHAR(120) DEFAULT '',
  company VARCHAR(120) NOT NULL DEFAULT 'RCM',
  category VARCHAR(120) NOT NULL,
  sub_category VARCHAR(120) DEFAULT '',
  source VARCHAR(40) NOT NULL DEFAULT 'RCM', -- 'RCM' or 'OTHER'
  pack_size VARCHAR(64) DEFAULT '',
  mrp NUMERIC(10, 2) NOT NULL DEFAULT 0,
  dp NUMERIC(10, 2) NOT NULL DEFAULT 0,
  selling_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  pv NUMERIC(10, 2) NOT NULL DEFAULT 0,
  planned_from1 NUMERIC(10, 2),
  planned_from2 NUMERIC(10, 2),
  planned_to NUMERIC(10, 2),
  image_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  show_on_store BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_source ON products (source);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products (brand);
CREATE INDEX IF NOT EXISTS idx_products_company ON products (company);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products (is_featured);
CREATE INDEX IF NOT EXISTS idx_products_show ON products (show_on_store);

CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  store_name_en VARCHAR(200) NOT NULL DEFAULT 'Sadguru Aarogyaa Niilayam',
  store_name_te VARCHAR(200) NOT NULL DEFAULT 'సద్గురు ఆరోగ్య నిలయం',
  powered_by_en VARCHAR(200) NOT NULL DEFAULT 'BEST FOOD @ LOW PRICES',
  powered_by_te VARCHAR(200) NOT NULL DEFAULT 'అందుబాటు ధరల్లో నాణ్యమైన నిత్యావసర వస్తువులు',
  logo_url TEXT DEFAULT '',
  tagline_en VARCHAR(255) NOT NULL DEFAULT 'RCM Wonder World Quick — Transforming Lives with the Power of Values',
  tagline_te VARCHAR(255) NOT NULL DEFAULT 'ఆనందం | ఆరోగ్యం | ఆదాయం — అమ్మకాలు కాదు నమ్మకాలు',
  owner_name_en VARCHAR(120) NOT NULL DEFAULT 'Kuppam Janardhana',
  owner_name_te VARCHAR(120) NOT NULL DEFAULT 'కుప్పం జనార్ధన',
  phone VARCHAR(40) NOT NULL DEFAULT '9440262688',
  whatsapp VARCHAR(40) NOT NULL DEFAULT '919440262688',
  address_en TEXT NOT NULL DEFAULT 'Near ESI Hospital, Devapuram Second Line, Krishna Nagar Main Road, Guntur - 522002, Andhra Pradesh',
  address_te TEXT NOT NULL DEFAULT 'ESI ఆసుపత్రి దగ్గర, దేవాపురం సెకండ్ లైన్, కృష్ణనగర్ మెయిన్‌రోడ్, గుంటూరు - 522002, ఆంధ్రప్రదేశ్',
  maps_url TEXT DEFAULT '',
  hours_en VARCHAR(120) NOT NULL DEFAULT 'Mon - Sat: 9:00 AM - 9:00 PM | Sun: 9:00 AM - 2:00 PM',
  hours_te VARCHAR(120) NOT NULL DEFAULT 'సోమ - శని: ఉదయం 9:00 - రాత్రి 9:00 | ఆది: ఉదయం 9:00 - మధ్యాహ్నం 2:00',
  announcement_en TEXT DEFAULT 'Home Delivery Available in Guntur! Call or WhatsApp 9440 2626 88 to order.',
  announcement_te TEXT DEFAULT 'గుంటూరులో హోమ్ డెలివరీ అందుబాటులో ఉంది! ఆర్డర్ కోసం 9440 2626 88 కు కాల్ లేదా వాట్సాప్ చేయండి.',
  show_dp_public BOOLEAN NOT NULL DEFAULT FALSE,
  show_pv_public BOOLEAN NOT NULL DEFAULT FALSE,
  default_lang VARCHAR(8) NOT NULL DEFAULT 'en',
  home_delivery_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  price_list_note VARCHAR(120) DEFAULT 'Updated 1-Dec-2026',
  site_content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  rate_key VARCHAR(200) PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  blocked_until TIMESTAMPTZ
);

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
);

CREATE INDEX IF NOT EXISTS idx_categories_active ON categories (is_active);
CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories (sort_order, name);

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
);

CREATE INDEX IF NOT EXISTS idx_companies_active ON companies (is_active);
CREATE INDEX IF NOT EXISTS idx_companies_sort ON companies (sort_order, name);

CREATE TABLE IF NOT EXISTS brands (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) UNIQUE NOT NULL,
  name_te VARCHAR(120) DEFAULT '',
  company VARCHAR(120) NOT NULL DEFAULT 'RCM',
  source VARCHAR(40) NOT NULL DEFAULT 'RCM', -- 'RCM' or 'OTHER'
  description TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_brands_active ON brands (is_active);
CREATE INDEX IF NOT EXISTS idx_brands_company ON brands (company);
CREATE INDEX IF NOT EXISTS idx_brands_source ON brands (source);

-- Automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_settings_updated_at ON store_settings;
CREATE TRIGGER trg_settings_updated_at
  BEFORE UPDATE ON store_settings
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_companies_updated_at ON companies;
CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_brands_updated_at ON brands;
CREATE TRIGGER trg_brands_updated_at
  BEFORE UPDATE ON brands
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON admin_users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
