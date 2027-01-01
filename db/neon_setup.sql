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


-- =====================================================================
-- Sadguru Aarogyaa Niilayam — Initial Seed Data (323 RCM Products)
-- Source: Price_List_-_Main_Sheet.pdf (Last Update: 1-Dec-2026)
-- Safe to re-run: uses ON CONFLICT DO NOTHING
-- =====================================================================

INSERT INTO store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO products (
  sku, name, name_te, brand, category, sub_category, source, pack_size,
  mrp, dp, selling_price, pv, planned_from1, planned_from2, planned_to,
  image_url, description, in_stock, is_featured, show_on_store
) VALUES
('RCM-001', 'Refined Iodised Salt, 1 kg', '', 'Swechha', 'Food & Grocery', 'Salt', 'RCM', '1 kg', 28.0, 20.0, 20.0, 7.0, 19.16, 18.83, 17.29, '/images/cat-grains-atta.jpg', 'Authentic Swechha salt available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-002', 'Chakki Fresh Atta, 2 kg', '', 'Swechha', 'Food & Grocery', 'Atta / Flour', 'RCM', '2 kg', 143.0, 120.0, 120.0, 23.0, 117.24, 116.16, 111.1, '/images/cat-grains-atta.jpg', '100% whole wheat chakki-ground fresh atta — soft rotis rich in natural dietary fiber.', TRUE, FALSE, TRUE),
('RCM-003', 'Chakki Fresh Atta, 5 kg', '', 'Swechha', 'Food & Grocery', 'Atta / Flour', 'RCM', '5 kg', 343.0, 290.0, 290.0, 56.0, 283.28, 280.65, 268.33, '/images/cat-grains-atta.jpg', '100% whole wheat chakki-ground fresh atta — soft rotis rich in natural dietary fiber.', TRUE, TRUE, TRUE),
('RCM-004', 'Multi grain Atta, 2 kg (Made with 12 Grains)', '', 'Swechha', 'Food & Grocery', 'Atta / Flour', 'RCM', '2 kg', 203.0, 182.0, 182.0, 53.0, 175.64, 173.15, 161.49, '/images/cat-grains-atta.jpg', 'Wholesome 12-grain atta blend (wheat, oats, flaxseed, fenugreek & more) for stronger family nutrition.', TRUE, TRUE, TRUE),
('RCM-005', 'Besan, 500 g (Sanagapindi)', '', 'Swechha', 'Food & Grocery', 'Atta / Flour', 'RCM', '500 g', 98.0, 82.0, 82.0, 16.0, 80.08, 79.33, 75.81, '/images/cat-grains-atta.jpg', 'Authentic Swechha atta / flour available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-006', 'Rice Bran Oil, 1 L Physically Refined 15000 PPM Oryzanol', '', 'Health Guard', 'Food & Grocery', 'Cooking Oil', 'RCM', '1 L', 275.0, 227.0, 227.0, 84.0, 216.92, 212.97, 194.49, '/images/cat-cooking-oil.jpg', 'Physically refined Rice Bran Oil with 15,000 PPM Oryzanol — heart-friendly, light cooking oil for everyday Indian meals.', TRUE, TRUE, TRUE),
('RCM-007', 'Rice Bran Oil, 5 L Physically Refined 15000 PPM Oryzanol', '', 'Health Guard', 'Food & Grocery', 'Cooking Oil', 'RCM', '5 L', 1419.0, 1170.0, 1170.0, 435.0, 1117.8, 1097.36, 1001.66, '/images/cat-cooking-oil.jpg', 'Physically refined Rice Bran Oil with 15,000 PPM Oryzanol — heart-friendly, light cooking oil for everyday Indian meals.', TRUE, TRUE, TRUE),
('RCM-008', 'Rice Bran Oil, 15 L Physically Refined 15000 PPM Oryzanol', '', 'Health Guard', 'Food & Grocery', 'Cooking Oil', 'RCM', '15 L', 4244.0, 3500.0, 3500.0, 1301.0, 3343.88, 3282.73, 2996.51, '/images/cat-cooking-oil.jpg', 'Physically refined Rice Bran Oil with 15,000 PPM Oryzanol — heart-friendly, light cooking oil for everyday Indian meals.', TRUE, FALSE, TRUE),
('RCM-009', 'Elite Premium Tea, 250 g', '', 'Swechha', 'Food & Grocery', 'Tea', 'RCM', '250 g', 156.0, 125.0, 125.0, 63.0, 117.44, 114.48, 100.62, '/images/cat-snacks-tea.jpg', 'Authentic Swechha tea available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-010', 'Elite Premium Tea, 500 g', '', 'Swechha', 'Food & Grocery', 'Tea', 'RCM', '500 g', 300.0, 240.0, 240.0, 120.0, 225.6, 219.96, 193.56, '/images/cat-snacks-tea.jpg', 'Authentic Swechha tea available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-011', 'Popular Tea, 15 g', '', 'Swechha', 'Food & Grocery', 'Tea', 'RCM', '15 g', 10.0, 9.0, 9.0, 4.0, 8.52, 8.33, 7.45, '/images/cat-snacks-tea.jpg', 'Authentic Swechha tea available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-012', 'Popular Tea, 250 g', '', 'Swechha', 'Food & Grocery', 'Tea', 'RCM', '250 g', 150.0, 115.0, 115.0, 58.0, 108.04, 105.31, 92.55, '/images/cat-snacks-tea.jpg', 'Authentic Swechha tea available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-013', 'Popular Tea, 500 g', '', 'Swechha', 'Food & Grocery', 'Tea', 'RCM', '500 g', 275.0, 220.0, 220.0, 110.0, 206.8, 201.63, 177.43, '/images/cat-snacks-tea.jpg', 'Authentic Swechha tea available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-014', 'Chai Masala, 50 g', '', 'Swechha', 'Food & Grocery', 'Tea', 'RCM', '50 g', 63.0, 54.0, 54.0, 32.0, 50.16, 48.66, 41.62, '/images/cat-snacks-tea.jpg', 'Authentic Swechha tea available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-015', 'Pure Instant Coffee, 50 g', '', 'Swechha', 'Food & Grocery', 'Coffee', 'RCM', '50 g', 221.0, 179.0, 179.0, 119.0, 164.72, 159.13, 132.95, '/images/cat-snacks-tea.jpg', 'Authentic Swechha coffee available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-016', 'Classic Gold Pure Instant Coffee, 50 g', '', 'Swechha', 'Food & Grocery', 'Coffee', 'RCM', '50 g', 249.0, 199.0, 199.0, 119.0, 184.72, 179.13, 152.95, '/images/cat-snacks-tea.jpg', 'Authentic Swechha coffee available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-017', 'Energy Vita Refill Pack, 500 g', '', 'Swechha', 'Food & Grocery', 'Energy Drink', 'RCM', '500 g', 269.0, 225.0, 225.0, 140.0, 208.2, 201.62, 170.82, '/images/cat-snacks-tea.jpg', 'Authentic Swechha energy drink available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-018', 'Energy Vita Plus, 500 g', '', 'Swechha', 'Food & Grocery', 'Energy Drink', 'RCM', '500 g', 275.0, 235.0, 235.0, 146.0, 217.48, 210.62, 178.5, '/images/cat-snacks-tea.jpg', 'Authentic Swechha energy drink available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-019', 'Detox green Tea Kahwa, 36 g - 12 Sachets', '', 'Swechha', 'Food & Grocery', 'Green Tea', 'RCM', '12 Sachets', 87.0, 71.0, 71.0, 47.0, 65.36, 63.15, 52.81, '/images/cat-snacks-tea.jpg', 'Authentic Swechha green tea available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-020', 'Good Sip, 27 g', '', 'Good Dot', 'Food & Grocery', 'Herbal Tea / Drinks', 'RCM', '27 g', 24.0, 20.0, 20.0, 15.0, 18.2, 17.5, 14.2, '/images/cat-snacks-tea.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, FALSE, TRUE),
('RCM-021', 'Prodiet Banana Caramel(200g)', '', 'Nutricharge', 'Food & Grocery', 'Protein Drink', 'RCM', '200g', 888.0, 712.0, 712.0, 600.0, 640.0, 611.8, 479.8, '/images/cat-snacks-tea.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-022', 'Prodiet Coffee Hazelnut(200g)', '', 'Nutricharge', 'Food & Grocery', 'Protein Drink', 'RCM', '200g', 888.0, 712.0, 712.0, 600.0, 640.0, 611.8, 479.8, '/images/cat-snacks-tea.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-023', 'Veggie Soup, 50 g', '', 'Good Dot', 'Food & Grocery', 'Soup', 'RCM', '50 g', 50.0, 40.0, 40.0, 27.0, 36.76, 35.49, 29.55, '/images/cat-gooddot.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, TRUE, TRUE),
('RCM-024', 'Scrunch Mango Squash, 700 Ml', '', 'Scrunch', 'Food & Grocery', 'Cool Drink', 'RCM', '700 Ml', 187.0, 150.0, 150.0, 80.0, 140.4, 136.64, 119.04, '/images/cat-snacks-tea.jpg', 'Authentic Scrunch cool drink available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-025', 'Scrunch Rose Syrup', '', 'Scrunch', 'Food & Grocery', 'Cool Drink', 'RCM', '', 161.0, 129.0, 129.0, 73.0, 120.24, 116.81, 100.75, '/images/cat-snacks-tea.jpg', 'Authentic Scrunch cool drink available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-026', 'Scrunch Mango, 250 g', '', 'Scrunch', 'Food & Grocery', 'Cool Drink', 'RCM', '250 g', 78.0, 61.0, 61.0, 41.0, 56.08, 54.15, 45.13, '/images/cat-snacks-tea.jpg', 'Authentic Scrunch cool drink available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-027', 'Scrunch Orange, 250 g', '', 'Scrunch', 'Food & Grocery', 'Cool Drink', 'RCM', '250 g', 78.0, 61.0, 61.0, 41.0, 56.08, 54.15, 45.13, '/images/cat-snacks-tea.jpg', 'Authentic Scrunch cool drink available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-028', 'Nutricharge Refresher Pomagranate', '', 'Nutricharge', 'Food & Grocery', 'Cool Drink', 'RCM', '', 64.0, 51.0, 51.0, 42.0, 45.96, 43.99, 34.75, '/images/cat-snacks-tea.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-029', 'Nutricharge Refresher Orange', '', 'Nutricharge', 'Food & Grocery', 'Cool Drink', 'RCM', '', 64.0, 51.0, 51.0, 42.0, 45.96, 43.99, 34.75, '/images/cat-snacks-tea.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-030', 'Nutricharge Refresher Berry Blast', '', 'Nutricharge', 'Food & Grocery', 'Cool Drink', 'RCM', '', 64.0, 51.0, 51.0, 42.0, 45.96, 43.99, 34.75, '/images/cat-snacks-tea.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-031', 'Jaljeera Powder, 100 g', '', 'Trikara', 'Food & Grocery', 'Warm Drink', 'RCM', '100 g', 50.0, 42.0, 42.0, 25.0, 39.0, 37.83, 32.33, '/images/cat-snacks-tea.jpg', 'Authentic Trikara warm drink available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-032', 'Premium Honey, 250 g (German Lab Approved)', '', 'Swechha', 'Food & Grocery', 'Honey', 'RCM', '250 g', 175.0, 136.0, 136.0, 80.0, 126.4, 122.64, 105.04, '/images/cat-snacks-tea.jpg', 'Pure, natural German Lab Approved honey for daily immunity, energy, and sweetness.', TRUE, TRUE, TRUE),
('RCM-033', 'Fiber Rich Biscuit, 100 g', '', 'Swechha', 'Food & Grocery', 'Biscuits', 'RCM', '100 g', 31.0, 26.0, 26.0, 13.0, 24.44, 23.83, 20.97, '/images/cat-snacks-tea.jpg', 'Authentic Swechha biscuits available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-034', 'Jeera Biscuit, 50 g', '', 'Swechha', 'Food & Grocery', 'Biscuits', 'RCM', '50 g', 18.0, 15.0, 15.0, 8.0, 14.04, 13.66, 11.9, '/images/cat-snacks-tea.jpg', 'Authentic Swechha biscuits available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-035', 'Cashew Butter Biscuit, 60 g', '', 'Swechha', 'Food & Grocery', 'Biscuits', 'RCM', '60 g', 23.0, 20.0, 20.0, 10.0, 18.8, 18.33, 16.13, '/images/cat-snacks-tea.jpg', 'Authentic Swechha biscuits available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-036', 'Coconut Biscuit, 90 g', '', 'Swechha', 'Food & Grocery', 'Biscuits', 'RCM', '90 g', 31.0, 26.0, 26.0, 13.0, 24.44, 23.83, 20.97, '/images/cat-snacks-tea.jpg', 'Authentic Swechha biscuits available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-037', 'Orange Crème Biscuit(35g)', '', 'Swechha', 'Food & Grocery', 'Biscuits', 'RCM', '35g', 13.0, 10.0, 10.0, 4.0, 9.52, 9.33, 8.45, '/images/cat-snacks-tea.jpg', 'Authentic Swechha biscuits available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-038', 'Snookies Chocolate Cream Biscuit, 100 g', '', 'Swechha', 'Food & Grocery', 'Biscuits', 'RCM', '100 g', 35.0, 29.0, 29.0, 15.0, 27.2, 26.5, 23.2, '/images/cat-snacks-tea.jpg', 'Authentic Swechha biscuits available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-039', 'Methi Khakhra, 200 g', '', 'Swechha', 'Food & Grocery', 'Khakhra', 'RCM', '200 g', 80.0, 66.0, 66.0, 37.0, 61.56, 59.82, 51.68, '/images/cat-snacks-tea.jpg', 'Authentic Swechha khakhra available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-040', 'Joybites Choco Almond Bar, 30g', '', 'Swechha', 'Food & Grocery', 'Chocolates', 'RCM', '30g', 38.0, 30.0, 30.0, 19.0, 27.72, 26.83, 22.65, '/images/cat-snacks-tea.jpg', 'Authentic Swechha chocolates available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-041', 'Joybites Fruit And Nut Bar, 30 g', '', 'Swechha', 'Food & Grocery', 'Chocolates', 'RCM', '30 g', 38.0, 30.0, 30.0, 18.0, 27.84, 26.99, 23.03, '/images/cat-snacks-tea.jpg', 'Authentic Swechha chocolates available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-042', 'Corn Flakes, 250 g', '', 'Swechha', 'Food & Grocery', 'Flakes', 'RCM', '250 g', 96.0, 77.0, 77.0, 51.0, 70.88, 68.48, 57.26, '/images/cat-snacks-tea.jpg', 'Authentic Swechha flakes available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-043', 'Choco Flakes, 250 g', '', 'Swechha', 'Food & Grocery', 'Flakes', 'RCM', '250 g', 119.0, 100.0, 100.0, 67.0, 91.96, 88.81, 74.07, '/images/cat-snacks-tea.jpg', 'Authentic Swechha flakes available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-044', 'Noodles, 70 g', '', 'Good Dot', 'Food & Grocery', 'Ready to Cook', 'RCM', '70 g', 25.0, 20.0, 20.0, 10.0, 18.8, 18.33, 16.13, '/images/cat-gooddot.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, TRUE, TRUE),
('RCM-045', 'Tomato Ketchup, 400 g', '', 'Swechha', 'Food & Grocery', 'Sauces', 'RCM', '400 g', 80.0, 70.0, 70.0, 35.0, 65.8, 64.16, 56.46, '/images/cat-spices-pantry.jpg', 'Authentic Swechha sauces available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-046', 'Tomato Ketchup, 90 g', '', 'Swechha', 'Food & Grocery', 'Sauces', 'RCM', '90 g', 29.0, 25.0, 25.0, 12.0, 23.56, 23.0, 20.36, '/images/cat-spices-pantry.jpg', 'Authentic Swechha sauces available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-047', 'Schezwan Chutney, 90 g', '', 'Swechha', 'Food & Grocery', 'Sauces', 'RCM', '90 g', 41.0, 33.0, 33.0, 21.0, 30.48, 29.49, 24.87, '/images/cat-spices-pantry.jpg', 'Authentic Swechha sauces available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-048', 'Mix Fruit Jam, 200 g', '', 'Swechha', 'Food & Grocery', 'Jam', 'RCM', '200 g', 85.0, 72.0, 72.0, 43.0, 66.84, 64.82, 55.36, '/images/cat-spices-pantry.jpg', 'Authentic Swechha jam available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-049', 'Ready To Cook Biryani, 150 g', '', 'Good Dot', 'Food & Grocery', 'Ready to Cook', 'RCM', '150 g', 87.0, 69.0, 69.0, 45.0, 63.6, 61.49, 51.59, '/images/cat-gooddot.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, TRUE, TRUE),
('RCM-050', 'Proteiz, 175 g', '', 'Good Dot', 'Food & Grocery', 'Ready to Cook', 'RCM', '175 g', 91.0, 80.0, 80.0, 48.0, 74.24, 71.98, 61.42, '/images/cat-gooddot.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, TRUE, TRUE),
('RCM-051', 'Proteiz Pakoda MAsala', '', 'RCM', 'Food & Grocery', 'Ready to Cook', 'RCM', '', 15.0, 12.0, 12.0, 6.0, 11.28, 11.0, 9.68, '/images/cat-gooddot.jpg', 'Authentic RCM ready to cook available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-052', 'Vegetarian Bytz, 250 g', '', 'Good Dot', 'Food & Grocery', 'Ready to Cook', 'RCM', '250 g', 170.0, 144.0, 144.0, 89.0, 133.32, 129.14, 109.56, '/images/cat-gooddot.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, TRUE, TRUE),
('RCM-053', 'Curry Paste, 80 g', '', 'Good Dot', 'Food & Grocery', 'Ready to Cook', 'RCM', '80 g', 75.0, 60.0, 60.0, 38.0, 55.44, 53.65, 45.29, '/images/cat-gooddot.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, FALSE, TRUE),
('RCM-054', 'Bytz Masala', '', 'Good Dot', 'Food & Grocery', 'Ready to Cook', 'RCM', '', 15.0, 12.0, 12.0, 6.0, 11.28, 11.0, 9.68, '/images/cat-gooddot.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, FALSE, TRUE),
('RCM-055', 'Amla Candy, 200 g', '', 'Swechha', 'Food & Grocery', 'Ready to Eat', 'RCM', '200 g', 112.0, 94.0, 94.0, 56.0, 87.28, 84.65, 72.33, '/images/cat-gooddot.jpg', 'Authentic Swechha ready to eat available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-056', 'HG Soan Papdi, 250 g', '', 'Swechha', 'Food & Grocery', 'Sweets', 'RCM', '250 g', 119.0, 98.0, 98.0, 59.0, 90.92, 88.15, 75.17, '/images/cat-snacks-tea.jpg', 'Authentic Swechha sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-057', 'HG Soan Papdi, 450 g', '', 'Swechha', 'Food & Grocery', 'Sweets', 'RCM', '450 g', 213.0, 175.0, 175.0, 105.0, 162.4, 157.47, 134.37, '/images/cat-snacks-tea.jpg', 'Authentic Swechha sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-058', 'Orange Soan Papdi, 250 g', '', 'Swechha', 'Food & Grocery', 'Sweets', 'RCM', '250 g', 133.0, 106.0, 106.0, 64.0, 98.32, 95.31, 81.23, '/images/cat-snacks-tea.jpg', 'Authentic Swechha sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-059', 'Ghee Soan Papdi, 250 g', '', 'Swechha', 'Food & Grocery', 'Sweets', 'RCM', '250 g', 156.0, 130.0, 130.0, 65.0, 122.2, 119.15, 104.85, '/images/cat-snacks-tea.jpg', 'Authentic Swechha sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-060', 'Gulab Jamun(1 kg)', '', 'Swechha', 'Food & Grocery', 'Sweets', 'RCM', '1 kg', 248.0, 210.0, 210.0, 105.0, 197.4, 192.47, 169.37, '/images/cat-snacks-tea.jpg', 'Authentic Swechha sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-061', 'Gulab Jamun (500 g)', '', 'RCM', 'Food & Grocery', 'Sweets', 'RCM', '500gm', 150.0, 126.0, 126.0, 63.0, 118.44, 115.48, 101.62, '/images/cat-snacks-tea.jpg', 'Authentic RCM sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-062', 'Rasgulla, 1 kg', '', 'Swechha', 'Food & Grocery', 'Sweets', 'RCM', '1 kg', 210.0, 182.0, 182.0, 91.0, 171.08, 166.8, 146.78, '/images/cat-snacks-tea.jpg', 'Authentic Swechha sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-063', 'Rasgulla 500 g', '', 'RCM', 'Food & Grocery', 'Sweets', 'RCM', '500gm', 131.0, 110.0, 110.0, 55.0, 103.4, 100.82, 88.72, '/images/cat-snacks-tea.jpg', 'Authentic RCM sweets available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-064', 'Masaaledar Mixture, 25g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '25g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-065', 'Masaaledar Mixture, 170 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '170 g', 61.0, 54.0, 54.0, 27.0, 50.76, 49.49, 43.55, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-066', 'Masaaledar Mixture, 400g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '400g', 133.0, 116.0, 116.0, 58.0, 109.04, 106.31, 93.55, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-067', 'Khatta Meetha Mixture, 170 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '170 g', 61.0, 54.0, 54.0, 27.0, 50.76, 49.49, 43.55, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-068', 'Khatta Meetha Mixture, 400 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '400 g', 133.0, 116.0, 116.0, 58.0, 109.04, 106.31, 93.55, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-069', 'Majedar Bhujia, 25 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '25 g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-070', 'Majedar Bhujia, 170 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '170 g', 71.0, 60.0, 60.0, 30.0, 56.4, 54.99, 48.39, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-071', 'Majedar Bhujia, 400 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '400 g', 158.0, 130.0, 130.0, 65.0, 122.2, 119.15, 104.85, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-072', 'Aloo Bhujia, 25g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '25g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-073', 'Aloo Bhujia, 170 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '170 g', 68.0, 56.0, 56.0, 28.0, 52.64, 51.32, 45.16, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-074', 'Laungi Sev, 25g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '25g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-075', 'Coated Peanut, 25 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '25 g', 12.0, 10.0, 10.0, 5.0, 9.4, 9.17, 8.07, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-076', 'Crunchy Moong Dal, 80 g', '', 'Swechha', 'Food & Grocery', 'Namkeens', 'RCM', '80 g', 35.0, 30.0, 30.0, 15.0, 28.2, 27.5, 24.2, '/images/cat-snacks-tea.jpg', 'Authentic Swechha namkeens available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-077', 'Mango Pickle, 250 g', '', 'Swechha', 'Food & Grocery', 'Pickles', 'RCM', '250 g', 64.0, 53.0, 53.0, 32.0, 49.16, 47.66, 40.62, '/images/cat-spices-pantry.jpg', 'Authentic Swechha pickles available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-078', 'Mixed Pickle, 250 g', '', 'Swechha', 'Food & Grocery', 'Pickles', 'RCM', '250 g', 64.0, 53.0, 53.0, 32.0, 49.16, 47.66, 40.62, '/images/cat-spices-pantry.jpg', 'Authentic Swechha pickles available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-079', 'Mirchi Kutta Pickle 200g', '', 'Swechha', 'Food & Grocery', 'Pickles', 'RCM', '200g', 53.0, 45.0, 45.0, 27.0, 41.76, 40.49, 34.55, '/images/cat-spices-pantry.jpg', 'Authentic Swechha pickles available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-080', 'Athana Mirchi, 200 g', '', 'Swechha', 'Food & Grocery', 'Pickles', 'RCM', '200 g', 47.0, 40.0, 40.0, 24.0, 37.12, 35.99, 30.71, '/images/cat-spices-pantry.jpg', 'Authentic Swechha pickles available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-081', 'Anardana goli, 100 g', '', 'Trikara', 'Food & Grocery', 'Digestive', 'RCM', '100 g', 50.0, 42.0, 42.0, 25.0, 39.0, 37.83, 32.33, '/images/cat-ayurvedic.jpg', 'Authentic Trikara digestive available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-082', 'Hajma goli, 100 g', '', 'Trikara', 'Food & Grocery', 'Digestive', 'RCM', '100 g', 50.0, 42.0, 42.0, 25.0, 39.0, 37.83, 32.33, '/images/cat-ayurvedic.jpg', 'Authentic Trikara digestive available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-083', 'Hing Peda', '', 'Trikara', 'Food & Grocery', 'Digestive', 'RCM', '', 55.0, 46.0, 46.0, 28.0, 42.64, 41.32, 35.16, '/images/cat-ayurvedic.jpg', 'Authentic Trikara digestive available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-084', 'Prash Awaleh, 500 g', '', 'Trikara', 'Food & Grocery', 'Chyawanprash', 'RCM', '500 g', 217.0, 175.0, 175.0, 111.0, 161.68, 156.46, 132.04, '/images/cat-ayurvedic.jpg', 'Authentic Trikara chyawanprash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-085', 'Mouth Freshner, 50g', '', 'Swechha', 'Food & Grocery', 'Mouth Freshener', 'RCM', '50g', 58.0, 50.0, 50.0, 29.0, 46.52, 45.16, 38.78, '/images/cat-snacks-tea.jpg', 'Authentic Swechha mouth freshener available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-086', 'Chana Papad, 250 g', '', 'Swechha', 'Food & Grocery', 'Papad', 'RCM', '250 g', 98.0, 86.0, 86.0, 43.0, 80.84, 78.82, 69.36, '/images/cat-gooddot.jpg', 'Authentic Swechha papad available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-087', 'Garlic Chana Papad, 250 g', '', 'Swechha', 'Food & Grocery', 'Papad', 'RCM', '250 g', 100.0, 88.0, 88.0, 4.0, 87.52, 87.33, 86.45, '/images/cat-gooddot.jpg', 'Authentic Swechha papad available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-088', 'Moong Papad, 250 g', '', 'Swechha', 'Food & Grocery', 'Papad', 'RCM', '250 g', 138.0, 112.0, 112.0, 56.0, 105.28, 102.65, 90.33, '/images/cat-gooddot.jpg', 'Authentic Swechha papad available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-089', 'Moong Papad, 400 g', '', 'Swechha', 'Food & Grocery', 'Papad', 'RCM', '400 g', 215.0, 173.0, 173.0, 87.0, 162.56, 158.47, 139.33, '/images/cat-gooddot.jpg', 'Authentic Swechha papad available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-090', 'Turmeric Powder, 100 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '100 g', 54.0, 48.0, 48.0, 29.0, 44.52, 43.16, 36.78, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-091', 'Turmeric Powder, 200 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '200 g', 106.0, 95.0, 95.0, 57.0, 88.16, 85.48, 72.94, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-092', 'Turmeric Powder, 500 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '500 g', 261.0, 234.0, 234.0, 140.0, 217.2, 210.62, 179.82, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-093', 'Chilli Powder, 100 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '100 g', 72.0, 59.0, 59.0, 35.0, 54.8, 53.16, 45.46, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-094', 'Chilli Powder, 200 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '200 g', 144.0, 117.0, 117.0, 70.0, 108.6, 105.31, 89.91, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-095', 'Chilli Powder, 500 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '500 g', 355.0, 289.0, 289.0, 173.0, 268.24, 260.11, 222.05, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-096', 'Coriander Powder, 200 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '200 g', 103.0, 82.0, 82.0, 44.0, 76.72, 74.65, 64.97, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-097', 'Coriander Powder, 50 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '50 g', 28.0, 22.0, 22.0, 12.0, 20.56, 20.0, 17.36, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-098', 'Jeera Sabut, 100 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '100 g', 73.0, 64.0, 64.0, 24.0, 61.12, 59.99, 54.71, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-099', 'Hing, 25 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '25 g', 63.0, 50.0, 50.0, 30.0, 46.4, 44.99, 38.39, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-100', 'Garam Masala, 50 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '50 g', 70.0, 58.0, 58.0, 35.0, 53.8, 52.16, 44.46, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-101', 'Sabji Masala, 100 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '100 g', 71.0, 58.0, 58.0, 35.0, 53.8, 52.16, 44.46, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-102', 'Maharaja Mix Masala(100g)', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '100g', 95.0, 76.0, 76.0, 46.0, 70.48, 68.32, 58.2, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-103', 'Rasoi Tadka, 100 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '100 g', 89.0, 72.0, 72.0, 43.0, 66.84, 64.82, 55.36, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-104', 'Chaat Masala(100g)', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '100g', 95.0, 74.0, 74.0, 44.0, 68.72, 66.65, 56.97, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-105', 'Chai Masala, 50 g', '', 'Swechha', 'Food & Grocery', 'Spices', 'RCM', '50 g', 63.0, 50.0, 50.0, 30.0, 46.4, 44.99, 38.39, '/images/cat-spices-pantry.jpg', 'Authentic Swechha spices available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-106', 'Proteiz Pakoda MAsala', '', 'Good Dot', 'Food & Grocery', 'Spices', 'RCM', '', 15.0, 12.0, 12.0, 6.0, 11.28, 11.0, 9.68, '/images/cat-spices-pantry.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, FALSE, TRUE),
('RCM-107', 'Bytz Masala', '', 'Good Dot', 'Food & Grocery', 'Spices', 'RCM', '', 15.0, 12.0, 12.0, 6.0, 11.28, 11.0, 9.68, '/images/cat-spices-pantry.jpg', 'Plant-powered Good Dot wholesome food — rich in protein, tasty, and easy to prepare at home.', TRUE, FALSE, TRUE),
('RCM-108', 'Chana Dal, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 83.0, 68.0, 68.0, 20.0, 65.6, 64.66, 60.26, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-109', 'Chana Dal, 900 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '900 g', 173.0, 143.0, 143.0, 43.0, 137.84, 135.82, 126.36, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-110', 'Moong Dhuli, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 86.0, 74.0, 74.0, 22.0, 71.36, 70.33, 65.49, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-111', 'Moong Dhuli, 900 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '900 g', 191.0, 163.0, 163.0, 49.0, 157.12, 154.82, 144.04, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-112', 'Moong Chilka, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 93.0, 78.0, 78.0, 23.0, 75.24, 74.16, 69.1, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-113', 'Chana Kesari, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 73.0, 60.0, 60.0, 18.0, 57.84, 56.99, 53.03, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-114', 'Chana Kabuli, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 81.0, 66.0, 66.0, 20.0, 63.6, 62.66, 58.26, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-115', 'Rajma Chitra, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 110.0, 100.0, 100.0, 30.0, 96.4, 94.99, 88.39, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-116', 'Mix Dal 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 86.0, 74.0, 74.0, 22.0, 71.36, 70.33, 65.49, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-117', 'Masoor Malka, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 75.0, 64.0, 64.0, 19.0, 61.72, 60.83, 56.65, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-118', 'Masoor Malka, 900 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '900 g', 163.0, 139.0, 139.0, 42.0, 133.96, 131.99, 122.75, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-119', 'Arhar Dal, 400 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '400 g', 118.0, 100.0, 100.0, 30.0, 96.4, 94.99, 88.39, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-120', 'Arhar Dal, 900 g', '', 'Swechha', 'Food & Grocery', 'Dal / Pulses', 'RCM', '900 g', 231.0, 200.0, 200.0, 60.0, 192.8, 189.98, 176.78, '/images/cat-grains-atta.jpg', 'Authentic Swechha dal / pulses available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-121', 'Poha 500g', '', 'Swechha', 'Food & Grocery', 'Poha', 'RCM', '500g', 64.0, 54.0, 54.0, 16.0, 52.08, 51.33, 47.81, '/images/cat-grains-atta.jpg', 'Authentic Swechha poha available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-122', 'Gharana Rice 5kg', '', 'Swechha', 'Food & Grocery', 'Rice', 'RCM', '5kg', 500.0, 425.0, 425.0, 126.0, 409.88, 403.96, 376.24, '/images/cat-grains-atta.jpg', 'Authentic Swechha rice available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-123', 'Basmati Rice, 1 kg', '', 'Swechha', 'Food & Grocery', 'Rice', 'RCM', '1 kg', 166.0, 145.0, 145.0, 42.0, 139.96, 137.99, 128.75, '/images/cat-grains-atta.jpg', 'Authentic Swechha rice available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-124', 'Rozana Rice, 5 kg', '', 'Swechha', 'Food & Grocery', 'Rice', 'RCM', '5 kg', 655.0, 555.0, 555.0, 165.0, 535.2, 527.45, 491.15, '/images/cat-grains-atta.jpg', 'Authentic Swechha rice available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-125', 'Giloy Tulsi Ras, 1 L', '', 'Trikara', 'Health Care', 'Ayurvedic', 'RCM', '1 L', 263.0, 211.0, 211.0, 113.0, 197.44, 192.13, 167.27, '/images/cat-ayurvedic.jpg', 'Traditional Ayurvedic herbal ras supporting natural immunity and seasonal wellness.', TRUE, TRUE, TRUE),
('RCM-126', 'Madhu Sanyam Ras, 1 L', '', 'Trikara', 'Health Care', 'Ayurvedic', 'RCM', '1l', 498.0, 410.0, 410.0, 260.0, 378.8, 366.58, 309.38, '/images/cat-ayurvedic.jpg', 'Ayurvedic herbal formulation designed to support balanced sugar & healthy metabolism.', TRUE, TRUE, TRUE),
('RCM-127', 'Aloe Vera, Amla, Seabuckthorn Ras, 1 L', '', 'Trikara', 'Health Care', 'Ayurvedic', 'RCM', '1l', 263.0, 211.0, 211.0, 113.0, 197.44, 192.13, 167.27, '/images/cat-ayurvedic.jpg', 'Authentic Trikara ayurvedic available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-128', 'Trikara Panch Tulsi Drop, 30 ml', '', 'Trikara', 'Health Care', 'Ayurvedic', 'RCM', '30 Ml', 173.0, 141.0, 141.0, 89.0, 130.32, 126.14, 106.56, '/images/cat-ayurvedic.jpg', 'Concentrated 5-Tulsi herbal drops — easy daily wellness boost for water or warm tea.', TRUE, TRUE, TRUE),
('RCM-129', 'Prash Awaleh, 500 g', '', 'Trikara', 'Health Care', 'Ayurvedic', 'RCM', '500 g', 217.0, 175.0, 175.0, 111.0, 161.68, 156.46, 132.04, '/images/cat-ayurvedic.jpg', 'Authentic Trikara ayurvedic available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-130', 'Anardana goli, 100 g', '', 'Trikara', 'Health Care', 'Ayurvedic', 'RCM', '100 g', 47.0, 38.0, 38.0, 24.0, 35.12, 33.99, 28.71, '/images/cat-ayurvedic.jpg', 'Authentic Trikara ayurvedic available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-131', 'Hajma goli, 100 g', '', 'Trikara', 'Health Care', 'Ayurvedic', 'RCM', '100 g', 47.0, 40.0, 40.0, 24.0, 37.12, 35.99, 30.71, '/images/cat-ayurvedic.jpg', 'Authentic Trikara ayurvedic available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-132', 'Health guard gamma Oryzanol Capsules, 60 Capsules', '', 'Health Guard', 'Health Care', 'Food Supplement', 'RCM', '60 Capsules', 780.0, 510.0, 510.0, 383.0, 464.04, 446.04, 361.78, '/images/cat-nutrition.jpg', 'Authentic Health Guard food supplement available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-133', 'Nutricharge Woman', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 489.0, 392.0, 392.0, 330.0, 352.4, 336.89, 264.29, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, TRUE, TRUE),
('RCM-134', 'Nutricharge Man', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 399.0, 320.0, 320.0, 270.0, 287.6, 274.91, 215.51, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, TRUE, TRUE),
('RCM-135', 'Nutricharge Kids Cocoa, 300 g', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '300 g', 711.0, 569.0, 569.0, 480.0, 511.4, 488.84, 383.24, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, TRUE, TRUE),
('RCM-136', 'Nutricharge Bio Age', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 1333.0, 1068.0, 1068.0, 900.0, 960.0, 917.7, 719.7, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, TRUE, TRUE),
('RCM-137', 'Nutricharge Veg Omega', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 355.0, 285.0, 285.0, 240.0, 256.2, 244.92, 192.12, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-138', 'Nutricharge Dha 200', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 799.0, 641.0, 641.0, 540.0, 576.2, 550.82, 432.02, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-139', 'Nutricharge View', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 604.0, 484.0, 484.0, 408.0, 435.04, 415.86, 326.1, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-140', 'Nutricharge Dha Twist', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 399.0, 320.0, 320.0, 270.0, 287.6, 274.91, 215.51, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-141', 'Nutricharge S5', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 489.0, 392.0, 392.0, 330.0, 352.4, 336.89, 264.29, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-142', 'Nutricharge Doy Pack Cocoa Prodiet', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 999.0, 801.0, 801.0, 675.0, 720.0, 688.28, 539.78, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-143', 'Nutricharge Doy Pack Strawberry Prodiet', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 999.0, 801.0, 801.0, 675.0, 720.0, 688.28, 539.78, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-144', 'Nutricharge Kesar Pista Prodiet, 200 g', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '200 g', 960.0, 769.0, 769.0, 648.0, 691.24, 660.78, 518.22, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-145', 'Nutricharge All Pro, 300g', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '300g', 1080.0, 864.0, 864.0, 648.0, 786.24, 755.78, 613.22, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-146', 'Nutricharge Prodiet Banana Caramel(200g)', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '200g', 888.0, 712.0, 712.0, 600.0, 640.0, 611.8, 479.8, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-147', 'Nutricharge Prodiet Coffee Hazelnut(200g)', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '200g', 888.0, 712.0, 712.0, 600.0, 640.0, 611.8, 479.8, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-148', 'Nutricharge B J Combo Pack', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 3111.0, 2492.0, 2492.0, 2100.0, 2240.0, 2141.3, 1679.3, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-149', 'Nutricharge Gainer', '', 'Nutricharge', 'Health Care', 'Food Supplement', 'RCM', '', 1405.0, 1125.0, 1125.0, 900.0, 1017.0, 974.7, 776.7, '/images/cat-nutrition.jpg', 'Trusted Nutricharge daily nutrition supplement formulated for active, healthy Indian families.', TRUE, FALSE, TRUE),
('RCM-150', 'Garden Gold, 500', '', 'Harit Sanjivani', 'Home Care', 'Plants Manure', 'RCM', '', 120.0, 100.0, 100.0, 75.0, 91.0, 87.48, 70.98, '/images/cat-home-care.jpg', 'Authentic Harit Sanjivani plants manure available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-151', 'Dishwash Bar, 100g', '', 'Pixie', 'Home Care', 'Dish Wash', 'RCM', '100g', 12.0, 10.0, 10.0, 4.0, 9.52, 9.33, 8.45, '/images/cat-home-care.jpg', 'Authentic Pixie dish wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-152', 'Dishwash Bar, 300 g', '', 'Pixie', 'Home Care', 'Dish Wash', 'RCM', '300 g', 48.0, 34.0, 34.0, 20.0, 31.6, 30.66, 26.26, '/images/cat-home-care.jpg', 'Authentic Pixie dish wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-153', 'Dishwash Liquid, 500 ml', '', 'Pixie', 'Home Care', 'Dish Wash', 'RCM', '500 Ml', 125.0, 124.0, 124.0, 74.0, 115.12, 111.64, 95.36, '/images/cat-home-care.jpg', 'Authentic Pixie dish wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-154', 'Green Scrub Pad', '', 'Pixie', 'Home Care', 'Dish Wash', 'RCM', '', 13.0, 10.0, 10.0, 5.0, 9.4, 9.17, 8.07, '/images/cat-home-care.jpg', 'Authentic Pixie dish wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-155', 'Laundry Soap, 130 g', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '130 g', 22.0, 16.0, 16.0, 8.0, 15.04, 14.66, 12.9, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-156', 'Laundry Soap, 215 g', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '215 g', 35.0, 26.0, 26.0, 13.0, 24.44, 23.83, 20.97, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, TRUE, TRUE),
('RCM-157', 'Revito All Purpose Soap, 150 g', '', 'Revito', 'Home Care', 'Detergent', 'RCM', '150 g', 42.0, 36.0, 36.0, 18.0, 33.84, 32.99, 29.03, '/images/cat-home-care.jpg', 'Authentic Revito detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-158', 'Bizz Power Plus Detergent Cake, 140g', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '140g', 15.0, 12.0, 12.0, 5.0, 11.4, 11.17, 10.07, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-159', 'Bizz Prime Detergent Cake, 250 g', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '250 g', 42.0, 36.0, 36.0, 22.0, 33.36, 32.33, 27.49, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-160', 'Liquid Detergent, 500 ml', '', 'Pixie', 'Home Care', 'Detergent', 'RCM', '500 Ml', 145.0, 115.0, 115.0, 69.0, 106.72, 103.48, 88.3, '/images/cat-home-care.jpg', 'Authentic Pixie detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-161', 'Pixie Liquid Blue, 100 Ml', '', 'Pixie', 'Home Care', 'Detergent', 'RCM', '100 Ml', 30.0, 29.0, 29.0, 17.0, 26.96, 26.16, 22.42, '/images/cat-home-care.jpg', 'Authentic Pixie detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-162', 'Bizz Power Plus Washing Powder, 130 g', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '130 g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-163', 'Bizz Power Plus Washing Powder, 2 kg', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '2 kg', 178.0, 164.0, 164.0, 82.0, 154.16, 150.31, 132.27, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-164', 'Bizz Power Plus Washing Powder, 500 g', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '500 g', 45.0, 42.0, 42.0, 21.0, 39.48, 38.49, 33.87, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-165', 'Revito Premium Washing Powder, 2 kg', '', 'Revito', 'Home Care', 'Detergent', 'RCM', '2 kg', 313.0, 282.0, 282.0, 169.0, 261.72, 253.78, 216.6, '/images/cat-home-care.jpg', 'Authentic Revito detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-166', 'Revito Washing Powder, 500 gm', '', 'Revito', 'Home Care', 'Detergent', 'RCM', '500 gm', 80.0, 72.0, 72.0, 43.0, 66.84, 64.82, 55.36, '/images/cat-home-care.jpg', 'Authentic Revito detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-167', 'Bizz Prime Washing Powder, 500 g', '', 'Bizz', 'Home Care', 'Detergent', 'RCM', '500 g', 140.0, 120.0, 120.0, 72.0, 111.36, 107.98, 92.14, '/images/cat-home-care.jpg', 'Authentic Bizz detergent available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-168', 'Floor Cleaner, 500 ml', '', 'Pixie', 'Home Care', 'Floor Cleaner', 'RCM', '500 Ml', 120.0, 102.0, 102.0, 61.0, 94.68, 91.81, 78.39, '/images/cat-home-care.jpg', 'Authentic Pixie floor cleaner available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-169', 'Glass Cleaner, 500 ml', '', 'Pixie', 'Home Care', 'Glass Cleaner', 'RCM', '500 Ml', 110.0, 86.0, 86.0, 52.0, 79.76, 77.32, 65.88, '/images/cat-home-care.jpg', 'Authentic Pixie glass cleaner available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-170', 'Active Phenyl Lavender, 1 L', '', 'Pixie', 'Home Care', 'Phenyl', 'RCM', '1 L', 85.0, 68.0, 68.0, 34.0, 63.92, 62.32, 54.84, '/images/cat-home-care.jpg', 'Authentic Pixie phenyl available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-171', 'Active Phenyl Mogra, 1 L', '', 'Pixie', 'Home Care', 'Phenyl', 'RCM', '1 L', 85.0, 68.0, 68.0, 34.0, 63.92, 62.32, 54.84, '/images/cat-home-care.jpg', 'Authentic Pixie phenyl available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-172', 'Active Phenyl Mogra, 5 L', '', 'Pixie', 'Home Care', 'Phenyl', 'RCM', '5 L', 400.0, 300.0, 300.0, 150.0, 282.0, 274.95, 241.95, '/images/cat-home-care.jpg', 'Authentic Pixie phenyl available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-173', 'Toilet Cleaner', '', 'Pixie', 'Home Care', 'Toilet Cleaner', 'RCM', '', 110.0, 88.0, 88.0, 53.0, 81.64, 79.15, 67.49, '/images/cat-home-care.jpg', 'Authentic Pixie toilet cleaner available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-174', 'Fresh Punch Gel Air Freshner', '', 'Pixie', 'Home Care', 'Room Freshener', 'RCM', '', 70.0, 55.0, 55.0, 33.0, 51.04, 49.49, 42.23, '/images/cat-home-care.jpg', 'Authentic Pixie room freshener available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-175', 'Magic Bloom Gel Air Freshner', '', 'Pixie', 'Home Care', 'Room Freshener', 'RCM', '', 70.0, 55.0, 55.0, 33.0, 51.04, 49.49, 42.23, '/images/cat-home-care.jpg', 'Authentic Pixie room freshener available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-176', 'Chandan Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 7.0, 6.0, 6.0, 3.0, 5.64, 5.5, 4.84, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-177', 'Desi gulab Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 7.0, 6.0, 6.0, 3.0, 5.64, 5.5, 4.84, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-178', 'Kasturi Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 7.0, 5.0, 5.0, 3.0, 4.64, 4.5, 3.84, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-179', 'Kesar Kevda Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 7.0, 5.0, 5.0, 3.0, 4.64, 4.5, 3.84, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-180', 'Mogra Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 7.0, 6.0, 6.0, 3.0, 5.64, 5.5, 4.84, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-181', 'Saffron Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 12.0, 10.0, 10.0, 6.0, 9.28, 9.0, 7.68, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-182', 'Woods Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 15.0, 10.0, 10.0, 6.0, 9.28, 9.0, 7.68, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-183', 'Bhakti 2 In1', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 20.0, 19.0, 19.0, 11.0, 17.68, 17.16, 14.74, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-184', 'Camphor Agarbatti', '', 'Pratishtha', 'Home Care', 'Pooja', 'RCM', '', 30.0, 25.0, 25.0, 15.0, 23.2, 22.5, 19.2, '/images/cat-pooja-incense.jpg', 'Authentic Pratishtha pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-185', 'Camphor And gugal Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 37.0, 30.0, 30.0, 18.0, 27.84, 26.99, 23.03, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-186', 'Neem Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 37.0, 32.0, 32.0, 19.0, 29.72, 28.83, 24.65, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-187', 'Shringar Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 37.0, 30.0, 30.0, 18.0, 27.84, 26.99, 23.03, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-188', 'Premium Pack 3 In 1 Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 75.0, 64.0, 64.0, 38.0, 59.44, 57.65, 49.29, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-189', 'Family Pack 3 In 1 Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 75.0, 64.0, 64.0, 38.0, 59.44, 57.65, 49.29, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-190', 'Mahotsav (4 In 1) Premium Agarbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 100.0, 80.0, 80.0, 48.0, 74.24, 71.98, 61.42, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-191', 'Dhoopbatti', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 10.0, 10.0, 10.0, 5.0, 9.4, 9.17, 8.07, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-192', 'Sandalwood Dry Dhoop Sticks', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 15.0, 14.0, 14.0, 8.0, 13.04, 12.66, 10.9, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-193', 'Ananda Premium Dhoop Sticks', '', 'Divyaroma', 'Home Care', 'Pooja', 'RCM', '', 63.0, 50.0, 50.0, 30.0, 46.4, 44.99, 38.39, '/images/cat-pooja-incense.jpg', 'Authentic Divyaroma pooja available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-194', 'Super Comfy Regular Sanitary Napkin 240mm 7 pads', '', 'Key Soul', 'Personal Care', 'Sanitary Napkin', 'RCM', '', 35.0, 34.0, 34.0, 20.0, 31.6, 30.66, 26.26, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-195', 'Regular Extra Long Sanitary Napkin 280mm 6 pads', '', 'Key Soul', 'Personal Care', 'Sanitary Napkin', 'RCM', '', 50.0, 42.0, 42.0, 25.0, 39.0, 37.83, 32.33, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-196', 'Regular Extra Long Sanitary Napkin 280mm 15 pads', '', 'Key Soul', 'Personal Care', 'Sanitary Napkin', 'RCM', '', 120.0, 99.0, 99.0, 59.0, 91.92, 89.15, 76.17, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-197', 'Advance Safe & Long Sanitary Napkin 315mm 6 pads', '', 'Key Soul', 'Personal Care', 'Sanitary Napkin', 'RCM', '', 84.0, 76.0, 76.0, 46.0, 70.48, 68.32, 58.2, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-198', 'All Rounder Herbal Tooth Paste, 100 g', '', 'Cavigo', 'Personal Care', 'Toothpaste', 'RCM', '100 g', 74.0, 62.0, 62.0, 40.0, 57.2, 55.32, 46.52, '/images/cat-personal-care.jpg', 'Authentic Cavigo toothpaste available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-199', 'All Rounder Herbal Tooth Paste, 18 g', '', 'Cavigo', 'Personal Care', 'Toothpaste', 'RCM', '18 g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-personal-care.jpg', 'Authentic Cavigo toothpaste available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-200', 'All Rounder Herbal Toothpaste, 200 g', '', 'Cavigo', 'Personal Care', 'Toothpaste', 'RCM', '200 g', 125.0, 110.0, 110.0, 73.0, 101.24, 97.81, 81.75, '/images/cat-personal-care.jpg', 'Authentic Cavigo toothpaste available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-201', 'Herbal Tooth Paste, 100 g', '', 'Cavigo', 'Personal Care', 'Toothpaste', 'RCM', '100 g', 70.0, 55.0, 55.0, 35.0, 50.8, 49.16, 41.46, '/images/cat-personal-care.jpg', 'Authentic Cavigo toothpaste available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-202', 'Herbal Tooth Paste, 50 g', '', 'Cavigo', 'Personal Care', 'Toothpaste', 'RCM', '50 g', 30.0, 26.0, 26.0, 17.0, 23.96, 23.16, 19.42, '/images/cat-personal-care.jpg', 'Authentic Cavigo toothpaste available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-203', 'Dant Manjan', '', 'Cavigo', 'Personal Care', 'Tooth Powder', 'RCM', '', 60.0, 52.0, 52.0, 33.0, 48.04, 46.49, 39.23, '/images/cat-personal-care.jpg', 'Authentic Cavigo tooth powder available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-204', 'Ultra Soft Tooth Brush', '', 'Cavigo', 'Personal Care', 'Tooth Brush', 'RCM', '', 44.0, 40.0, 40.0, 24.0, 37.12, 35.99, 30.71, '/images/cat-personal-care.jpg', 'Authentic Cavigo tooth brush available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-205', 'Smile Toothbrush', '', 'Cavigo', 'Personal Care', 'Tooth Brush', 'RCM', '', 20.0, 18.0, 18.0, 9.0, 16.92, 16.5, 14.52, '/images/cat-personal-care.jpg', 'Authentic Cavigo tooth brush available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-206', 'Herbal Hair Oil, 150 Ml', '', 'Shinol', 'Personal Care', 'Hair Oil', 'RCM', '150 Ml', 85.0, 70.0, 70.0, 42.0, 64.96, 62.99, 53.75, '/images/cat-personal-care.jpg', 'Authentic Shinol hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-207', 'Herbal Hair Oil, 18 Ml', '', 'Shinol', 'Personal Care', 'Hair Oil', 'RCM', '18 Ml', 10.0, 9.0, 9.0, 4.0, 8.52, 8.33, 7.45, '/images/cat-personal-care.jpg', 'Authentic Shinol hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-208', 'Hair Revitalizer Oil, 150 Ml', '', 'Shinol', 'Personal Care', 'Hair Oil', 'RCM', '150 Ml', 95.0, 78.0, 78.0, 47.0, 72.36, 70.15, 59.81, '/images/cat-personal-care.jpg', 'Authentic Shinol hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-209', 'Sarson Neem Hair Oil, 150 Ml', '', 'Shinol', 'Personal Care', 'Hair Oil', 'RCM', '150 Ml', 85.0, 68.0, 68.0, 45.0, 62.6, 60.49, 50.59, '/images/cat-personal-care.jpg', 'Authentic Shinol hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-210', 'Nature Cool Oil, 18 Ml', '', 'Shinol', 'Personal Care', 'Hair Oil', 'RCM', '18 Ml', 14.0, 12.0, 12.0, 6.0, 11.28, 11.0, 9.68, '/images/cat-personal-care.jpg', 'Authentic Shinol hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-211', 'Moringa Hair Oil, 150 Ml', '', 'Vyomini', 'Personal Care', 'Hair Oil', 'RCM', '150 Ml', 225.0, 149.0, 149.0, 89.0, 138.32, 134.14, 114.56, '/images/cat-personal-care.jpg', 'Authentic Vyomini hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-212', 'Edible Coconut Oil (Bottle)-250ml', '', 'RCM', 'Personal Care', 'Hair Oil', 'RCM', '250ml', 210.0, 166.0, 166.0, 83.0, 156.04, 152.14, 133.88, '/images/cat-personal-care.jpg', 'Authentic RCM hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-213', 'Nature Cool Oil, 150 Ml', '', 'Shinol', 'Personal Care', 'Hair Oil', 'RCM', '150 Ml', 110.0, 90.0, 90.0, 54.0, 83.52, 80.98, 69.1, '/images/cat-personal-care.jpg', 'Authentic Shinol hair oil available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-214', 'Herbal Shampoo 150ml', '', 'Shinol', 'Personal Care', 'Shampoos', 'RCM', '150ml', 84.0, 72.0, 72.0, 47.0, 66.36, 64.15, 53.81, '/images/cat-personal-care.jpg', 'Authentic Shinol shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-215', 'Herbal Shampoo 6ml', '', 'Shinol', 'Personal Care', 'Shampoos', 'RCM', '6ml', 2.0, 2.0, 2.0, 1.0, 1.88, 1.83, 1.61, '/images/cat-personal-care.jpg', 'Authentic Shinol shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-216', 'Hairfall Control Shampoo, 200 Ml', '', 'Shinol', 'Personal Care', 'Shampoos', 'RCM', '200 Ml', 120.0, 112.0, 112.0, 74.0, 103.12, 99.64, 83.36, '/images/cat-personal-care.jpg', 'Authentic Shinol shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-217', 'Hairfall Control Shampoo, 6 Ml', '', 'Shinol', 'Personal Care', 'Shampoos', 'RCM', '6 Ml', 2.0, 2.0, 2.0, 1.0, 1.88, 1.83, 1.61, '/images/cat-personal-care.jpg', 'Authentic Shinol shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-218', 'Hairfall Control Shampoo, 80 Ml', '', 'Shinol', 'Personal Care', 'Shampoos', 'RCM', '80 Ml', 55.0, 42.0, 42.0, 28.0, 38.64, 37.32, 31.16, '/images/cat-personal-care.jpg', 'Authentic Shinol shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-219', 'Health And Shine Shampoo, 200 Ml', '', 'Revito', 'Personal Care', 'Shampoos', 'RCM', '200 Ml', 125.0, 110.0, 110.0, 73.0, 101.24, 97.81, 81.75, '/images/cat-personal-care.jpg', 'Authentic Revito shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-220', 'Anti Dandruff Shampoo, 200 Ml', '', 'Shinol', 'Personal Care', 'Shampoos', 'RCM', '200 Ml', 140.0, 118.0, 118.0, 71.0, 109.48, 106.14, 90.52, '/images/cat-personal-care.jpg', 'Authentic Shinol shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-221', 'Moringa Shampoo, 200 Ml', '', 'Vyomini', 'Personal Care', 'Shampoos', 'RCM', '200 Ml', 290.0, 222.0, 222.0, 149.0, 204.12, 197.12, 164.34, '/images/cat-personal-care.jpg', 'Authentic Vyomini shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-222', 'Moringa Hair Conditioner, 100 Ml', '', 'Vyomini', 'Personal Care', 'Shampoos', 'RCM', '100 Ml', 130.0, 119.0, 119.0, 71.0, 110.48, 107.14, 91.52, '/images/cat-personal-care.jpg', 'Authentic Vyomini shampoos available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-223', 'Key Soul Keratin Shampoo 175 Ml', '', 'Key Soul', 'Personal Care', 'Shampoos', 'RCM', '175 Ml', 439.0, 239.0, 239.0, 143.0, 221.84, 215.12, 183.66, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-224', 'Hair Care Serum', '', 'Key Soul', 'Personal Care', 'Hair Care', 'RCM', '', 499.0, 449.0, 449.0, 269.0, 416.72, 404.08, 344.9, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-225', 'Hair Revival Kit', '', 'Key Soul', 'Personal Care', 'Hair Care', 'RCM', '', 1699.0, 1599.0, 1599.0, 959.0, 1483.92, 1438.85, 1227.87, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-226', 'Floral Soap, 40 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '40 g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-227', 'Jasmine Bath Soap, 38 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '38 g', 13.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-228', 'Jasmine Soap, 100 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '100 g', 38.0, 32.0, 32.0, 16.0, 30.08, 29.33, 25.81, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-229', 'Neem Soap, 100 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '100 g', 38.0, 32.0, 32.0, 16.0, 30.08, 29.33, 25.81, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-230', 'Neem Soap, 125g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '125g', 32.0, 28.0, 28.0, 14.0, 26.32, 25.66, 22.58, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-231', 'Neem Soap, 38 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '38 g', 13.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-232', 'Lemongrass And Lemon Soap, 75 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '75 g', 38.0, 32.0, 32.0, 20.0, 29.6, 28.66, 24.26, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-233', 'Watermelon And Mint Soap, 75 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '75 g', 40.0, 32.0, 32.0, 20.0, 29.6, 28.66, 24.26, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-234', 'Haldi And Chandan Soap, 100 g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '100 g', 38.0, 34.0, 34.0, 21.0, 31.48, 30.49, 25.87, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-235', 'Haldi And Chandan Soap, 125g', '', 'Ena', 'Personal Care', 'Soaps', 'RCM', '125g', 38.0, 32.0, 32.0, 20.0, 29.6, 28.66, 24.26, '/images/cat-personal-care.jpg', 'Authentic Ena soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-236', 'Glycerine Soap, 75 g', '', 'Nysa', 'Personal Care', 'Soaps', 'RCM', '75 g', 35.0, 30.0, 30.0, 19.0, 27.72, 26.83, 22.65, '/images/cat-personal-care.jpg', 'Authentic Nysa soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-237', 'Det Maxx Soap, 100 g', '', 'Nysa', 'Personal Care', 'Soaps', 'RCM', '100 g', 38.0, 34.0, 34.0, 21.0, 31.48, 30.49, 25.87, '/images/cat-personal-care.jpg', 'Authentic Nysa soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-238', 'Sensation Cream Bar, 100 g', '', 'Nysa', 'Personal Care', 'Soaps', 'RCM', '100 g', 45.0, 40.0, 40.0, 25.0, 37.0, 35.83, 30.33, '/images/cat-personal-care.jpg', 'Authentic Nysa soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-239', 'Moringa Soap, 100 g', '', 'Vyomini', 'Personal Care', 'Soaps', 'RCM', '100 g', 60.0, 58.0, 58.0, 35.0, 53.8, 52.16, 44.46, '/images/cat-personal-care.jpg', 'Authentic Vyomini soaps available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-240', 'Strawberry Body Wash, 200 Ml', '', 'Nysa', 'Personal Care', 'Body Wash', 'RCM', '200 Ml', 140.0, 110.0, 110.0, 66.0, 102.08, 98.98, 84.46, '/images/cat-personal-care.jpg', 'Authentic Nysa body wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-241', 'Face Wash, 60 Ml', '', 'Nysa', 'Personal Care', 'Face Wash', 'RCM', '60 Ml', 90.0, 75.0, 75.0, 45.0, 69.6, 67.49, 57.59, '/images/cat-personal-care.jpg', 'Authentic Nysa face wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-242', 'Moringa Face Scrub, 60 g', '', 'Vyomini', 'Personal Care', 'Face Scrub', 'RCM', '60 g', 125.0, 119.0, 119.0, 71.0, 110.48, 107.14, 91.52, '/images/cat-beauty-kits.jpg', 'Authentic Vyomini face scrub available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-243', 'Moringa Facial Kit', '', 'Vyomini', 'Personal Care', 'Make Up for Women', 'RCM', '', 249.0, 169.0, 169.0, 101.0, 156.88, 152.13, 129.91, '/images/cat-beauty-kits.jpg', 'Authentic Vyomini make up for women available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-244', 'Women''s Intimate Wash, 100 Ml', '', 'Key Soul', 'Personal Care', 'Intimate Wash', 'RCM', '100 Ml', 219.0, 129.0, 129.0, 77.0, 119.76, 116.14, 99.2, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-245', 'Women''s Intimate Wash, 20 Ml', '', 'Key Soul', 'Personal Care', 'Intimate Wash', 'RCM', '20 Ml', 35.0, 30.0, 30.0, 18.0, 27.84, 26.99, 23.03, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-246', 'Men''s Intimate Wash, 100 Ml', '', 'Key Soul', 'Personal Care', 'Intimate Wash', 'RCM', '100 Ml', 219.0, 119.0, 119.0, 71.0, 110.48, 107.14, 91.52, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-247', 'Unimen Shaving Cream, 70g', '', 'RCM', 'Personal Care', 'Shaving Cream', 'RCM', '70g', 75.0, 62.0, 62.0, 37.0, 57.56, 55.82, 47.68, '/images/cat-personal-care.jpg', 'Authentic RCM shaving cream available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-248', 'Men''s Razor Twin Blade Pack 5 Pcs', '', 'Authenzaa', 'Personal Care', 'Shaving Razors', 'RCM', '5 Pcs', 210.0, 110.0, 110.0, 66.0, 102.08, 98.98, 84.46, '/images/cat-personal-care.jpg', 'Authentic Authenzaa shaving razors available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-249', 'Women''s Razor Twin Blade Pack 3', '', 'Key Soul', 'Personal Care', 'Woman Razors', 'RCM', '', 166.0, 66.0, 66.0, 40.0, 61.2, 59.32, 50.52, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-250', 'Strobe Cream 3d Shine', '', 'Key Soul', 'Personal Care', 'Face Cream', 'RCM', '', 349.0, 269.0, 269.0, 161.0, 249.68, 242.11, 206.69, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-251', 'Sunscreen Cream Spf 50+ Pa+++', '', 'Key Soul', 'Personal Care', 'Face Cream', 'RCM', '', 249.0, 179.0, 179.0, 107.0, 166.16, 161.13, 137.59, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-252', 'Deep Moisturizing Body Lotion, 17 Ml', '', 'Nysa', 'Personal Care', 'Body Lotion', 'RCM', '17 Ml', 10.0, 9.0, 9.0, 4.0, 8.52, 8.33, 7.45, '/images/cat-personal-care.jpg', 'Authentic Nysa body lotion available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-253', 'Deep Moisturizing Body Lotion, 200 Ml', '', 'Nysa', 'Personal Care', 'Body Lotion', 'RCM', '200 Ml', 140.0, 120.0, 120.0, 72.0, 111.36, 107.98, 92.14, '/images/cat-personal-care.jpg', 'Authentic Nysa body lotion available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-254', 'Moringa Lotion, 200 Ml', '', 'Vyomini', 'Personal Care', 'Body Lotion', 'RCM', '200 Ml', 200.0, 169.0, 169.0, 101.0, 156.88, 152.13, 129.91, '/images/cat-personal-care.jpg', 'Authentic Vyomini body lotion available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-255', 'Glow Up Rose Delight (Cleanser & Toner)', '', 'Key Soul', 'Personal Care', 'Face Toner', 'RCM', '', 177.0, 89.0, 89.0, 53.0, 82.64, 80.15, 68.49, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-256', 'Night Care Face Serum', '', 'Key Soul', 'Personal Care', 'Face Care', 'RCM', '', 499.0, 449.0, 449.0, 269.0, 416.72, 404.08, 344.9, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-257', 'Daily Care Face Serum', '', 'Key Soul', 'Personal Care', 'Face Care', 'RCM', '', 499.0, 449.0, 449.0, 269.0, 416.72, 404.08, 344.9, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-258', 'Aloe Hydration Multi Purpose Cream, 10 g', '', 'Nysa', 'Personal Care', 'Face Cream', 'RCM', '10 g', 10.0, 9.0, 9.0, 3.0, 8.64, 8.5, 7.84, '/images/cat-ayurvedic.jpg', 'Authentic Nysa face cream available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-259', 'Aloe Hydration Multi Purpose Cream, 80 g', '', 'Nysa', 'Personal Care', 'Face Cream', 'RCM', '80 g', 100.0, 95.0, 95.0, 57.0, 88.16, 85.48, 72.94, '/images/cat-ayurvedic.jpg', 'Authentic Nysa face cream available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-260', 'Hydra Gel 50g', '', 'Nysa', 'Personal Care', 'Face Cream', 'RCM', '50g', 239.0, 139.0, 139.0, 83.0, 129.04, 125.14, 106.88, '/images/cat-personal-care.jpg', 'Authentic Nysa face cream available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-261', 'Fresh And Shine Cream, 50 g', '', 'Nysa', 'Personal Care', 'Face Cream', 'RCM', '50 g', 92.0, 83.0, 83.0, 49.0, 77.12, 74.82, 64.04, '/images/cat-personal-care.jpg', 'Authentic Nysa face cream available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-262', 'Moringa Cream, 80 g', '', 'Vyomini', 'Personal Care', 'Face Cream', 'RCM', '80 g', 225.0, 139.0, 139.0, 83.0, 129.04, 125.14, 106.88, '/images/cat-personal-care.jpg', 'Authentic Vyomini face cream available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-263', 'Flora Blossom Talc, 150 g', '', 'Nysa', 'Personal Care', 'Face Powder', 'RCM', '150 g', 80.0, 67.0, 67.0, 40.0, 62.2, 60.32, 51.52, '/images/cat-personal-care.jpg', 'Authentic Nysa face powder available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-264', 'Flora Blossom Talc, 20 g', '', 'Nysa', 'Personal Care', 'Face Powder', 'RCM', '20 g', 10.0, 9.0, 9.0, 4.0, 8.52, 8.33, 7.45, '/images/cat-personal-care.jpg', 'Authentic Nysa face powder available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-265', 'Prickly Heat Talc, 150 g', '', 'Nysa', 'Personal Care', 'Face Powder', 'RCM', '150 g', 80.0, 75.0, 75.0, 49.0, 69.12, 66.82, 56.04, '/images/cat-personal-care.jpg', 'Authentic Nysa face powder available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-266', 'Compact Powder, Medium', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 279.0, 189.0, 189.0, 125.0, 174.0, 168.13, 140.63, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-267', 'Lip Care, 10 Ml', '', 'Nysa', 'Personal Care', 'Lip Care', 'RCM', '10 Ml', 45.0, 42.0, 42.0, 25.0, 39.0, 37.83, 32.33, '/images/cat-beauty-kits.jpg', 'Authentic Nysa lip care available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-268', 'Lip Balm, Strawberry', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 199.0, 119.0, 119.0, 71.0, 110.48, 107.14, 91.52, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-269', 'Lip Lush Kit', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 799.0, 699.0, 699.0, 419.0, 648.72, 629.03, 536.85, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-270', 'Det Maxx Handwash Refill Pack, 1 L', '', 'Nysa', 'Personal Care', 'Hand Wash', 'RCM', '1 L', 240.0, 190.0, 190.0, 114.0, 176.32, 170.96, 145.88, '/images/cat-personal-care.jpg', 'Authentic Nysa hand wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-271', 'Det Maxx Handwash, 300 Ml', '', 'Nysa', 'Personal Care', 'Hand Wash', 'RCM', '300 Ml', 120.0, 105.0, 105.0, 63.0, 97.44, 94.48, 80.62, '/images/cat-personal-care.jpg', 'Authentic Nysa hand wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-272', 'Detmaxx Handwash Refill, 300 Ml', '', 'Nysa', 'Personal Care', 'Hand Wash', 'RCM', '300 Ml', 90.0, 70.0, 70.0, 42.0, 64.96, 62.99, 53.75, '/images/cat-personal-care.jpg', 'Authentic Nysa hand wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-273', 'Handwash Orange (700ml)', '', 'Nysa', 'Personal Care', 'Hand Wash', 'RCM', '700ml', 145.0, 118.0, 118.0, 59.0, 110.92, 108.15, 95.17, '/images/cat-personal-care.jpg', 'Authentic Nysa hand wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-274', 'Orange Handwash, 300 Ml', '', 'Nysa', 'Personal Care', 'Hand Wash', 'RCM', '300 Ml', 106.0, 86.0, 86.0, 52.0, 79.76, 77.32, 65.88, '/images/cat-personal-care.jpg', 'Authentic Nysa hand wash available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-275', 'Edge No gas Deodorant, 120 Ml', '', 'Krisp', 'Personal Care', 'Deodorants', 'RCM', '120 Ml', 199.0, 160.0, 160.0, 96.0, 148.48, 143.97, 122.85, '/images/cat-personal-care.jpg', 'Authentic Krisp deodorants available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-276', 'Eau De Parfum, 50 Ml', '', 'Krisp', 'Personal Care', 'Deodorants', 'RCM', '50 Ml', 399.0, 299.0, 299.0, 179.0, 277.52, 269.11, 229.73, '/images/cat-personal-care.jpg', 'Authentic Krisp deodorants available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-277', 'Infinity 4-in-1 Perfume, 80 Ml', '', 'Key Soul', 'Personal Care', 'Deodorants', 'RCM', '80 Ml', 699.0, 599.0, 599.0, 359.0, 555.92, 539.05, 460.07, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-278', 'Pain go, 30 g', '', 'Trikara', 'Personal Care', 'Pain Relief', 'RCM', '30 g', 84.0, 72.0, 72.0, 45.0, 66.6, 64.49, 54.59, '/images/cat-personal-care.jpg', 'Authentic Trikara pain relief available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-279', 'Pain Balm, 15 g', '', 'Trikara', 'Personal Care', 'Pain Relief', 'RCM', '15 g', 50.0, 45.0, 45.0, 27.0, 41.76, 40.49, 34.55, '/images/cat-personal-care.jpg', 'Authentic Trikara pain relief available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-280', 'Soflene, 25 Ml', '', 'Nysa', 'Personal Care', 'Skin Care', 'RCM', '25 Ml', 50.0, 49.0, 49.0, 29.0, 45.52, 44.16, 37.78, '/images/cat-beauty-kits.jpg', 'Authentic Nysa skin care available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-281', 'Foot Cream, 50 g', '', 'Nysa', 'Personal Care', 'Face Cream', 'RCM', '50 g', 99.0, 80.0, 80.0, 48.0, 74.24, 71.98, 61.42, '/images/cat-personal-care.jpg', 'Authentic Nysa face cream available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-282', 'Gloss Eyeliner, Black', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 359.0, 179.0, 179.0, 107.0, 166.16, 161.13, 137.59, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-283', 'Green Kajal', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 249.0, 149.0, 149.0, 89.0, 138.32, 134.14, 114.56, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-284', 'Liquid Sindoor, Red', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 209.0, 129.0, 129.0, 77.0, 119.76, 116.14, 99.2, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-285', 'Primer', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 399.0, 299.0, 299.0, 179.0, 277.52, 269.11, 229.73, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-286', 'Serum Kit', '', 'Key Soul', 'Personal Care', 'Make Up for Women', 'RCM', '', 799.0, 759.0, 759.0, 455.0, 704.4, 683.02, 582.92, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-287', 'Men Outer Elastic Brief Assorted, 100cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Drawers)', 'RCM', '', 275.0, 235.0, 235.0, 117.0, 220.96, 215.46, 189.72, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-288', 'Men Outer Elastic Brief Assorted , 95cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Drawers)', 'RCM', '', 275.0, 235.0, 235.0, 117.0, 220.96, 215.46, 189.72, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-289', 'Men Outer Elastic Brief Assorted , 90cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Drawers)', 'RCM', '', 260.0, 215.0, 215.0, 107.0, 202.16, 197.13, 173.59, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-290', 'Men Outer Elastic Brief Assorted , 85cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Drawers)', 'RCM', '', 260.0, 215.0, 215.0, 107.0, 202.16, 197.13, 173.59, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-291', 'Mens Fizz Outer Trunk Assorted , 100cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 310.0, 278.0, 278.0, 139.0, 261.32, 254.79, 224.21, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-292', 'Mens Fizz Outer Trunk Assorted , 95cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 310.0, 278.0, 278.0, 139.0, 261.32, 254.79, 224.21, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-293', 'Mens Fizz Outer Trunk Assorted , 90cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 285.0, 240.0, 240.0, 120.0, 225.6, 219.96, 193.56, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-294', 'Mens Fizz Outer Trunk Assorted , 85cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 285.0, 240.0, 240.0, 120.0, 225.6, 219.96, 193.56, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-295', 'Mens Mini Trunk Assorted , 100cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 285.0, 248.0, 248.0, 124.0, 233.12, 227.29, 200.01, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-296', 'Mens Mini Trunk Assorted , 95cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 285.0, 248.0, 248.0, 124.0, 233.12, 227.29, 200.01, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-297', 'Mens Mini Trunk Assorted , 90cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 260.0, 220.0, 220.0, 110.0, 206.8, 201.63, 177.43, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-298', 'Mens Mini Trunk Assorted , 85cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Full Drawers)', 'RCM', '', 260.0, 220.0, 220.0, 110.0, 206.8, 201.63, 177.43, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full drawers) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-299', 'Mens Deluxe Vest Assorted , 100cm', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 169.0, 155.0, 155.0, 77.0, 145.76, 142.14, 125.2, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-300', 'Mens Deluxe Vest Assorted , 95cm', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 169.0, 155.0, 155.0, 77.0, 145.76, 142.14, 125.2, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-301', 'Mens Deluxe Vest Assorted , 90cm', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 156.0, 135.0, 135.0, 67.0, 126.96, 123.81, 109.07, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-302', 'Mens Deluxe Vest Assorted , 85cm', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 156.0, 135.0, 135.0, 67.0, 126.96, 123.81, 109.07, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-303', 'Vest Rn(100)', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 126.0, 99.0, 99.0, 59.0, 91.92, 89.15, 76.17, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-304', 'Vest Rn(95)', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 120.0, 94.0, 94.0, 56.0, 87.28, 84.65, 72.33, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-305', 'Vest Rn(90)', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 115.0, 90.0, 90.0, 54.0, 83.52, 80.98, 69.1, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-306', 'Vest Rn(85)', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 115.0, 90.0, 90.0, 54.0, 83.52, 80.98, 69.1, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-307', 'Vest Rn(80)', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 115.0, 90.0, 90.0, 54.0, 83.52, 80.98, 69.1, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-308', 'Mens Relax Vest Rn Assorted , 85cm, 2 Pieces', '', 'Authenzaa', 'Inner Wear', 'Men (Cut Banians)', 'RCM', '', 240.0, 205.0, 205.0, 102.0, 192.76, 187.97, 165.53, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (cut banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-309', 'Super Rich Rcm Vest Rns (95)', '', 'Authenzaa', 'Inner Wear', 'Men (Full Banians)', 'RCM', '', 140.0, 110.0, 110.0, 66.0, 102.08, 98.98, 84.46, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-310', 'Super Rich Rcm Vest Rns (90)', '', 'Authenzaa', 'Inner Wear', 'Men (Full Banians)', 'RCM', '', 132.0, 104.0, 104.0, 62.0, 96.56, 93.65, 80.01, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-311', 'Super Rich Rcm Vest Rns (85)', '', 'Authenzaa', 'Inner Wear', 'Men (Full Banians)', 'RCM', '', 132.0, 104.0, 104.0, 62.0, 96.56, 93.65, 80.01, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men (full banians) available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-312', 'Panty 3XL/105', '', 'Key Soul', 'Inner Wear', 'Women Panty', 'RCM', '', 525.0, 489.0, 489.0, 293.0, 453.84, 440.07, 375.61, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-313', 'Panty XXL/100', '', 'Key Soul', 'Inner Wear', 'Women Panty', 'RCM', '', 500.0, 449.0, 449.0, 269.0, 416.72, 404.08, 344.9, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-314', 'Panty XL/95', '', 'Key Soul', 'Inner Wear', 'Women Panty', 'RCM', '', 500.0, 400.0, 400.0, 240.0, 371.2, 359.92, 307.12, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-315', 'Panty L/90', '', 'Key Soul', 'Inner Wear', 'Women Panty', 'RCM', '', 500.0, 400.0, 400.0, 240.0, 371.2, 359.92, 307.12, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-316', 'Panty M/85', '', 'Key Soul', 'Inner Wear', 'Women Panty', 'RCM', '', 500.0, 400.0, 400.0, 240.0, 371.2, 359.92, 307.12, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-317', 'Moringa Facial Kit (6 Steps Easy to Use)', '', 'Key Soul', 'Kits', 'Facial Kit', 'RCM', '', 249.0, 149.0, 149.0, 89.0, 138.32, 134.14, 114.56, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, TRUE, TRUE),
('RCM-318', 'Hair Revival Kit (Shampoo, Hair Oil, Serum, Tablets)', '', 'Key Soul', 'Kits', 'Hair Revival Kit', 'RCM', '', 1699.0, 1499.0, 1499.0, 899.0, 1391.12, 1348.87, 1151.09, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, TRUE, TRUE),
('RCM-319', 'Serum Kit (Daily Serum, Night Serum & Hair Serum)', '', 'Key Soul', 'Kits', 'Serum Kit', 'RCM', '', 799.0, 699.0, 699.0, 419.0, 648.72, 629.03, 536.85, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, TRUE, TRUE),
('RCM-320', 'Truvia Foldable Bag', '', 'Key Soul', 'Luggage & Bags', 'Bags', 'RCM', '', 349.0, 249.0, 249.0, 125.0, 234.0, 228.13, 200.63, '/images/cat-beauty-kits.jpg', 'Key Soul gentle personal & beauty care crafted for everyday confidence and comfort.', TRUE, FALSE, TRUE),
('RCM-321', 'Men Rain Coat Grey XL / XXL', '', 'Authenzaa', 'Rain Coats', 'Men Rain Coats', 'RCM', '', 699.0, 599.0, 599.0, 300.0, 563.0, 548.9, 482.9, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men rain coats available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-322', 'Men Rain Coat Black XL / XXL', '', 'Authenzaa', 'Rain Coats', 'Men Rain Coats', 'RCM', '', 699.0, 599.0, 599.0, 300.0, 563.0, 548.9, 482.9, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men rain coats available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE),
('RCM-323', 'Men Rain Coat Blue XL / XXL', '', 'Authenzaa', 'Rain Coats', 'Men Rain Coats', 'RCM', '', 699.0, 599.0, 599.0, 300.0, 563.0, 548.9, 482.9, '/images/cat-apparel-kits.jpg', 'Authentic Authenzaa men rain coats available at Sadguru Aarogyaa Niilayam (RCM Pickup Center, Guntur).', TRUE, FALSE, TRUE)
ON CONFLICT (sku) DO NOTHING;

-- Seed default companies (safe to re-run)
INSERT INTO companies (name, name_te, sort_order, is_active) VALUES
('RCM', 'RCM', 1, TRUE),
('IMC', 'IMC', 2, TRUE),
('Modicare', 'మోడికేర్', 3, TRUE),
('Kandishala', 'కందిశాల', 4, TRUE),
('Prabhakar Millets', 'ప్రభాకర్ మిల్లెట్స్', 5, TRUE)
ON CONFLICT (name) DO NOTHING;

-- Seed default categories (safe to re-run)
INSERT INTO categories (name, name_te, image_url, sort_order, is_active) VALUES
('Food & Grocery', 'ఆహారం & కిరాణా', '/images/cat-grains-atta.jpg', 1, TRUE),
('Health Care', 'ఆరోగ్యం & పోషణ', '/images/cat-nutrition.jpg', 2, TRUE),
('Personal Care', 'వ్యక్తిగత సంరక్షణ', '/images/cat-personal-care.jpg', 3, TRUE),
('Home Care', 'ఇంటి సంరక్షణ & పూజ', '/images/cat-home-care.jpg', 4, TRUE),
('Inner Wear', 'ఇన్నర్ వేర్', '/images/cat-apparel-kits.jpg', 5, TRUE),
('Kits', 'బ్యూటీ & కేర్ కిట్స్', '/images/cat-beauty-kits.jpg', 6, TRUE),
('Rain Coats', 'రెయిన్ కోట్స్', '/images/cat-apparel-kits.jpg', 7, TRUE),
('Luggage & Bags', 'బ్యాగులు', '/images/cat-apparel-kits.jpg', 8, TRUE),
('Other Healthy', 'ఇతర ఆరోగ్య ఉత్పత్తులు', '/images/cat-ayurvedic.jpg', 9, TRUE)
ON CONFLICT (name) DO NOTHING;

-- Backfill any additional brands/categories present in products
INSERT INTO categories (name)
SELECT DISTINCT TRIM(category) FROM products
WHERE category IS NOT NULL AND TRIM(category) <> ''
ON CONFLICT (name) DO NOTHING;

INSERT INTO brands (name, company, source)
SELECT DISTINCT TRIM(brand), 'RCM', CASE WHEN UPPER(source) = 'OTHER' THEN 'OTHER' ELSE 'RCM' END
FROM products
WHERE brand IS NOT NULL AND TRIM(brand) <> ''
ON CONFLICT (name) DO NOTHING;

-- Quick check: run this after seeding to verify count
-- SELECT category, COUNT(*) FROM products GROUP BY category ORDER BY COUNT(*) DESC;