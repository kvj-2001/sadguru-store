# Sadguru Aarogyaa Niilayam (సద్గురు ఆరోగ్య నిలయం)

Bilingual (**English ⇄ Telugu**) online catalog & WhatsApp ordering website for **Sadguru Aarogyaa Niilayam — BEST FOOD @ LOW PRICES** (Authorised RCM Pickup Center & Display Wall, Guntur).

Built to deploy **free on Vercel or Netlify** with **Neon PostgreSQL** backend storage and an easy-to-use separate **`/admin`** portal for managing products, selling prices, stock, images, and non-RCM healthy products.

---

## What's Included

- **323 RCM Products Pre-Loaded** from `Price_List_-_Main_Sheet.pdf` (updated `1-Dec-2026`), including MRP, Distributor Price (DP), Selling Price, PV, Planned Prices, Brand, Category & Sub-category.
- **Brand Palette from Shop Pamphlets**: Teal Blue (`#197B9C`), RCM Navy (`#0D4A85`), Coral Rose (`#DD4765`), Leaf Green (`#4E9A18`), Amber Gold (`#E8A828`), and soft blush accents.
- **One-Tap Bilingual Toggle (`EN | తెలుగు`)** on both the customer storefront and `/admin`.
- **Smart Storefront**: Category showcase cards, instant search, brand/category/source (`RCM` vs `Other Healthy`) filters, Featured & In-Stock toggles, Quick-View product modal, **Shopping List + Pre-Filled WhatsApp Order** straight to `9440 2626 88`.
- **Father-Friendly Admin Portal (`/admin`)**:
  - Separate URL (`/admin`) protected by server-verified login
  - Inline Selling Price editing (change price → tap Save!)
  - One-tap In Stock / Out of Stock toggle
  - Add/Edit products (both RCM and non-RCM **Other Healthy Products**)
  - Upload product photos directly from phone camera/gallery (auto-compressed!) or paste any image URL
  - Store Settings tab (update phone, address, top announcement ribbon, and choose whether DP/PV prices are shown publicly or kept hidden)
  - CSV/JSON backup & bulk JSON import tools
- **Works Immediately Locally**: Before `DATABASE_URL` is connected, the app runs seamlessly with the bundled 323-product catalog and saves preview edits in `localStorage`.

---

## 1. Set Up Neon PostgreSQL (Free)

1. Sign up / log in at [neon.tech](https://neon.tech) and create a free project.
2. Open the **SQL Editor** inside your Neon dashboard.
3. Open [`db/neon_setup.sql`](db/neon_setup.sql), copy its entire contents, paste into Neon SQL Editor, and click **Run**.
   - This creates the `products`, `store_settings`, and `admin_users` tables and inserts all **323 RCM products** in one go (`ON CONFLICT (sku) DO NOTHING` makes it safe to re-run).
4. From Neon **Dashboard → Connection Details**, copy your **pooled** connection string (`postgresql://...`).

*(Alternative CLI option: `DATABASE_URL="postgresql://..." npm run seed:neon`)*

---

## 2. Deploy Free on Vercel or Netlify

Push this folder to a GitHub repository, then import it into **either** platform:

### Environment Variables (Required for live Neon DB + Admin login)
Add these in **Vercel → Settings → Environment Variables** or **Netlify → Site configuration → Environment variables**:

| Variable | Example / Notes |
| --- | --- |
| `DATABASE_URL` | Your Neon PostgreSQL connection string (`postgresql://...?sslmode=require`) |
| `ADMIN_USERNAME` | e.g. `janardhan` or `admin` |
| `ADMIN_PASSWORD` | A strong password only you & your father know |
| `AUTH_SECRET` | Random 32+ char string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |

Redeploy after adding environment variables.

### Accessing Admin
- Customer storefront: `https://your-site.vercel.app/` (or `.netlify.app/`)
- Admin portal: `https://your-site.vercel.app/admin` (or `.netlify.app/admin`)

---

## 3. Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Project Structure

```
├── api/                 # Vercel serverless API + shared handlers (api/_lib/)
├── netlify/functions/   # Netlify function wrappers reusing api/_lib/
├── db/
│   ├── schema.sql       # PostgreSQL tables & triggers
│   ├── seed.sql         # All 323 RCM products INSERT script
│   └── neon_setup.sql   # Combined one-shot SQL script for Neon SQL Editor
├── public/images/       # Optimized studio category & hero photography
├── scripts/
│   └── seed-neon.mjs    # Optional CLI seed helper
├── src/
│   ├── components/      # BrandLogo, CartDrawer, ProductModal, AdminProductModal
│   ├── data/            # i18n.js (EN/Telugu) & initialProducts.json (323 items)
│   ├── lib/api.js       # Neon API client with automatic local preview fallback
│   ├── pages/           # StorefrontPage.jsx & AdminPage.jsx
│   ├── utils/format.js  # INR format, discounts, image compression, CSV export
│   ├── App.jsx
│   └── index.css        # Vanilla CSS design system
├── netlify.toml
└── vercel.json
```
# sadguru-store
