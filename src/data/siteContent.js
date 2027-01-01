import { T } from './i18n';

export const DEFAULT_SITE_CONTENT = {
  // Hero & Shop Photo
  hero_image_url: '/images/hero-wellness-store.jpg',
  hero_badge_en: T.en.heroBadge,
  hero_badge_te: T.te.heroBadge,
  hero_title_1_en: T.en.heroTitle1,
  hero_title_1_te: T.te.heroTitle1,
  hero_title_gold_en: T.en.heroTitleGold,
  hero_title_gold_te: T.te.heroTitleGold,
  hero_title_2_en: T.en.heroTitle2,
  hero_title_2_te: T.te.heroTitle2,
  hero_subtitle_en: T.en.heroSubtitle,
  hero_subtitle_te: T.te.heroSubtitle,
  hero_shop_btn_en: T.en.heroShopBtn,
  hero_shop_btn_te: T.te.heroShopBtn,
  hero_whatsapp_btn_en: T.en.heroWhatsAppBtn,
  hero_whatsapp_btn_te: T.te.heroWhatsAppBtn,
  hero_stat_delivery_val_en: T.en.statDeliveryVal,
  hero_stat_delivery_val_te: T.te.statDeliveryVal,
  hero_card_show: true,
  hero_card_title_en: T.en.heroCardTitle,
  hero_card_title_te: T.te.heroCardTitle,
  hero_card_sub_en: T.en.heroCardSub,
  hero_card_sub_te: T.te.heroCardSub,

  // Promise strip (4 cards below hero)
  promise_show: true,
  p1_title_en: T.en.p1Title,
  p1_title_te: T.te.p1Title,
  p1_sub_en: T.en.p1Sub,
  p1_sub_te: T.te.p1Sub,
  p2_title_en: T.en.p2Title,
  p2_title_te: T.te.p2Title,
  p2_sub_en: T.en.p2Sub,
  p2_sub_te: T.te.p2Sub,
  p3_title_en: T.en.p3Title,
  p3_title_te: T.te.p3Title,
  p3_sub_en: T.en.p3Sub,
  p3_sub_te: T.te.p3Sub,
  p4_title_en: T.en.p4Title,
  p4_title_te: T.te.p4Title,
  p4_sub_en: T.en.p4Sub,
  p4_sub_te: T.te.p4Sub,

  // Category & Catalog headings
  cat_heading_en: T.en.catHeading,
  cat_heading_te: T.te.catHeading,
  cat_sub_en: T.en.catSub,
  cat_sub_te: T.te.catSub,
  catalog_heading_en: T.en.catalogHeading,
  catalog_heading_te: T.te.catalogHeading,
  catalog_sub_en: T.en.catalogSub,
  catalog_sub_te: T.te.catalogSub,

  // Wellness / Story Banner
  story_show: true,
  story_title_en: T.en.storyTitle,
  story_title_te: T.te.storyTitle,
  story_body_en: T.en.storyBody,
  story_body_te: T.te.storyBody,
  t1_title_en: T.en.t1Title,
  t1_title_te: T.te.t1Title,
  t1_sub_en: T.en.t1Sub,
  t1_sub_te: T.te.t1Sub,
  t2_title_en: T.en.t2Title,
  t2_title_te: T.te.t2Title,
  t2_sub_en: T.en.t2Sub,
  t2_sub_te: T.te.t2Sub,
  t3_title_en: T.en.t3Title,
  t3_title_te: T.te.t3Title,
  t3_sub_en: T.en.t3Sub,
  t3_sub_te: T.te.t3Sub,
  t4_title_en: T.en.t4Title,
  t4_title_te: T.te.t4Title,
  t4_sub_en: T.en.t4Sub,
  t4_sub_te: T.te.t4Sub,

  // Contact & Pickup Center Card
  contact_heading_en: T.en.contactHeading,
  contact_heading_te: T.te.contactHeading,
  contact_sub_en: T.en.contactSub,
  contact_sub_te: T.te.contactSub,
  pickup_show: true,
  pickup_title_en: T.en.pickupTitle,
  pickup_title_te: T.te.pickupTitle,
  pickup_body_en: T.en.pickupBody,
  pickup_body_te: T.te.pickupBody,
  pickup_p1_en: T.en.pickupP1,
  pickup_p1_te: T.te.pickupP1,
  pickup_p2_en: T.en.pickupP2,
  pickup_p2_te: T.te.pickupP2,
  pickup_p3_en: T.en.pickupP3,
  pickup_p3_te: T.te.pickupP3,
  pickup_p4_en: T.en.pickupP4,
  pickup_p4_te: T.te.pickupP4,

  // Footer
  copyright_en: T.en.copyright,
  copyright_te: T.te.copyright,

  // Slideshow (above Shop by Category)
  slideshow_show: true,
  slideshow_layout: 'wide', // 'wide' (16:7 rectangle) | 'standard' (16:9) | 'square' (1:1)
  slideshow_interval_ms: 4000, // 3000 | 4000 | 5000 | 7000
  slideshow_autoplay: true,
  slideshow_slides: [
    {
      id: 'slide-1',
      image_url: '/images/hero-wellness-store.jpg',
      title_en: 'Sadguru Aarogyaa Niilayam — BEST FOOD @ LOW PRICES',
      title_te: 'సద్గురు ఆరోగ్య నిలయం — అందుబాటు ధరల్లో నాణ్యమైన నిత్యావసరాలు',
      subtitle_en: 'RCM Wonder World Quick • Visit our live display wall in Guntur',
      subtitle_te: 'RCM వండర్ వరల్డ్ క్విక్ • గుంటూరులో మా లైవ్ డిస్‌ప్లే వాల్‌ను సందర్శించండి',
      link_url: '#catalog',
      sort_order: 1,
      is_active: true,
    },
    {
      id: 'slide-2',
      image_url: '/images/cat-cooking-oil.jpg',
      title_en: 'Health Guard Rice Bran Oil (15,000 PPM Oryzanol)',
      title_te: 'హెల్త్ గార్డ్ రైస్ బ్రాన్ ఆయిల్ (15,000 PPM ఒరైజనోల్)',
      subtitle_en: 'Heart-friendly cooking oil for everyday healthy family meals',
      subtitle_te: 'ప్రతి రోజు ఆరోగ్యకరమైన వంటకు నమ్మకమైన నూనె',
      link_url: '#catalog',
      sort_order: 2,
      is_active: true,
    },
    {
      id: 'slide-3',
      image_url: '/images/cat-nutrition.jpg',
      title_en: 'Daily Nutrition & Ayurvedic Wellness',
      title_te: 'రోజువారీ పోషణ & ఆయుర్వేద ఆరోగ్యం',
      subtitle_en: 'Nutricharge, Trikara, IMC & Modicare wellness picks at one place',
      subtitle_te: 'న్యూట్రిచార్జ్, త్రికార, IMC & మోడికేర్ ఉత్పత్తులు ఒకే చోట',
      link_url: '#catalog',
      sort_order: 3,
      is_active: true,
    },
    {
      id: 'slide-4',
      image_url: '/images/cat-gooddot.jpg',
      title_en: 'Plant-Powered Good Dot & Healthy Pantry',
      title_te: 'గుడ్ డాట్ & ఆరోగ్యకరమైన కిరాణా వస్తువులు',
      subtitle_en: 'Same-day home delivery in Guntur — call or WhatsApp 9440 2626 88',
      subtitle_te: 'గుంటూరులో అదే రోజు హోమ్ డెలివరీ — 9440 2626 88 కు కాల్ లేదా వాట్సాప్ చేయండి',
      link_url: '#contact',
      sort_order: 4,
      is_active: true,
    },
  ],
};

export function mergeSiteContent(raw) {
  const safe = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const merged = { ...DEFAULT_SITE_CONTENT };
  for (const key of Object.keys(DEFAULT_SITE_CONTENT)) {
    if (key === 'slideshow_slides') continue;
    const val = safe[key];
    if (typeof DEFAULT_SITE_CONTENT[key] === 'boolean') {
      if (typeof val === 'boolean') merged[key] = val;
    } else if (typeof DEFAULT_SITE_CONTENT[key] === 'number') {
      if (Number.isFinite(Number(val)) && Number(val) > 0) merged[key] = Number(val);
    } else if (val !== undefined && val !== null) {
      merged[key] = String(val);
    }
  }
  if (Array.isArray(safe.slideshow_slides) && safe.slideshow_slides.length > 0) {
    merged.slideshow_slides = safe.slideshow_slides
      .filter((s) => s && typeof s === 'object' && s.image_url)
      .map((s, idx) => ({
        id: String(s.id || `slide-${idx + 1}`),
        image_url: String(s.image_url),
        title_en: String(s.title_en || ''),
        title_te: String(s.title_te || ''),
        subtitle_en: String(s.subtitle_en || ''),
        subtitle_te: String(s.subtitle_te || ''),
        link_url: String(s.link_url || ''),
        sort_order: Number.isFinite(Number(s.sort_order)) ? Number(s.sort_order) : idx + 1,
        is_active: s.is_active !== false,
      }))
      .sort((a, b) => a.sort_order - b.sort_order);
  } else {
    merged.slideshow_slides = [...DEFAULT_SITE_CONTENT.slideshow_slides];
  }
  if (!merged.hero_image_url.trim()) {
    merged.hero_image_url = DEFAULT_SITE_CONTENT.hero_image_url;
  }
  return merged;
}

export function pickText(content, baseKey, lang = 'en') {
  const enVal = content?.[`${baseKey}_en`] ?? DEFAULT_SITE_CONTENT[`${baseKey}_en`] ?? '';
  const teVal = content?.[`${baseKey}_te`] ?? DEFAULT_SITE_CONTENT[`${baseKey}_te`] ?? '';
  if (lang === 'te') return teVal || enVal;
  return enVal || teVal;
}
