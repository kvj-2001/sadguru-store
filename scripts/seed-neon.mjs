import fs from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import { hashPassword } from '../api/_lib/auth.js';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('❌ Please set DATABASE_URL first.\nExample: DATABASE_URL="postgresql://..." npm run seed:neon');
  process.exit(1);
}

const sql = neon(dbUrl);
const products = JSON.parse(
  fs.readFileSync(path.resolve('src/data/initialProducts.json'), 'utf8')
);

async function run() {
  console.log('1) Ensuring schema tables exist...');
  const schema = fs.readFileSync(path.resolve('db/schema.sql'), 'utf8');
  for (const stmt of schema.split(';').map((s) => s.trim()).filter(Boolean)) {
    if (stmt.startsWith('--')) {
      const cleaned = stmt.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim();
      if (!cleaned) continue;
      await sql.query(cleaned);
    } else {
      await sql.query(stmt);
    }
  }

  console.log('2) Ensuring default store_settings row...');
  await sql`INSERT INTO store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`;

  console.log(`3) Inserting ${products.length} products (ON CONFLICT sku DO NOTHING)...`);
  let count = 0;
  for (const p of products) {
    await sql`
      INSERT INTO products (
        sku, name, name_te, brand, category, sub_category, source, pack_size,
        mrp, dp, selling_price, pv, planned_from1, planned_from2, planned_to,
        image_url, description, in_stock, is_featured, show_on_store
      ) VALUES (
        ${p.sku}, ${p.name}, ${p.name_te || ''}, ${p.brand}, ${p.category}, ${p.sub_category || ''},
        ${p.source || 'RCM'}, ${p.pack_size || ''}, ${p.mrp}, ${p.dp}, ${p.selling_price}, ${p.pv || 0},
        ${p.planned_from1 ?? null}, ${p.planned_from2 ?? null}, ${p.planned_to ?? null},
        ${p.image_url || ''}, ${p.description || ''},
        ${Boolean(p.in_stock)}, ${Boolean(p.is_featured)}, ${Boolean(p.show_on_store)}
      )
      ON CONFLICT (sku) DO NOTHING
    `;
    count++;
    if (count % 50 === 0) console.log(`   ...${count}/${products.length}`);
  }

  console.log('4) Ensuring default categories & brands from catalog...');
  const defaultCategories = [
    ['Food & Grocery', 'ఆహారం & కిరాణా', '/images/cat-grains-atta.jpg', 1],
    ['Health Care', 'ఆరోగ్యం & పోషణ', '/images/cat-nutrition.jpg', 2],
    ['Personal Care', 'వ్యక్తిగత సంరక్షణ', '/images/cat-personal-care.jpg', 3],
    ['Home Care', 'ఇంటి సంరక్షణ & పూజ', '/images/cat-home-care.jpg', 4],
    ['Inner Wear', 'ఇన్నర్ వేర్', '/images/cat-apparel-kits.jpg', 5],
    ['Kits', 'బ్యూటీ & కేర్ కిట్స్', '/images/cat-beauty-kits.jpg', 6],
    ['Rain Coats', 'రెయిన్ కోట్స్', '/images/cat-apparel-kits.jpg', 7],
    ['Luggage & Bags', 'బ్యాగులు', '/images/cat-apparel-kits.jpg', 8],
    ['Other Healthy', 'ఇతర ఆరోగ్య ఉత్పత్తులు', '/images/cat-ayurvedic.jpg', 9],
  ];
  for (const [name, name_te, image_url, sort_order] of defaultCategories) {
    await sql`
      INSERT INTO categories (name, name_te, image_url, sort_order, is_active)
      VALUES (${name}, ${name_te}, ${image_url}, ${sort_order}, TRUE)
      ON CONFLICT (name) DO NOTHING
    `;
  }
  await sql`
    INSERT INTO categories (name)
    SELECT DISTINCT TRIM(category) FROM products
    WHERE category IS NOT NULL AND TRIM(category) <> ''
    ON CONFLICT (name) DO NOTHING
  `;
  await sql`
    INSERT INTO brands (name, source)
    SELECT DISTINCT TRIM(brand), CASE WHEN UPPER(source) = 'OTHER' THEN 'OTHER' ELSE 'RCM' END
    FROM products
    WHERE brand IS NOT NULL AND TRIM(brand) <> ''
    ON CONFLICT (name) DO NOTHING
  `;

  // Optional admin user creation if ADMIN_USERNAME + ADMIN_PASSWORD passed
  if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
    const hash = hashPassword(process.env.ADMIN_PASSWORD);
    await sql`
      INSERT INTO admin_users (username, display_name, password_hash, role)
      VALUES (${process.env.ADMIN_USERNAME}, 'Store Owner', ${hash}, 'admin')
      ON CONFLICT (username) DO NOTHING
    `;
    console.log(`5) Admin user "${process.env.ADMIN_USERNAME}" ensured in admin_users table.`);
  }

  const [{ total }] = await sql`SELECT COUNT(*)::int AS total FROM products`;
  const [{ catTotal }] = await sql`SELECT COUNT(*)::int AS "catTotal" FROM categories`;
  const [{ brandTotal }] = await sql`SELECT COUNT(*)::int AS "brandTotal" FROM brands`;
  console.log(`✅ Done! Neon DB totals -> Products: ${total}, Categories: ${catTotal}, Brands: ${brandTotal}`);
}

run().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
