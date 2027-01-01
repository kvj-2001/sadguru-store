export function formatINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function getDiscountPercent(mrp, sell) {
  const m = Number(mrp);
  const s = Number(sell);
  if (!m || m <= s) return 0;
  return Math.round(((m - s) / m) * 100);
}

export function getSavingsAmount(mrp, sell) {
  const m = Number(mrp);
  const s = Number(sell);
  if (!m || m <= s) return 0;
  return Math.round((m - s) * 100) / 100;
}

export function compressImageFile(file, maxSize = 640, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function downloadFile(content, filename, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function safeHref(url, fallback = '') {
  const raw = String(url || '').trim();
  if (!raw) return fallback;
  if (raw.startsWith('#') || (raw.startsWith('/') && !raw.startsWith('//'))) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return raw;
  } catch {
    // invalid URL
  }
  return fallback;
}

export function productsToCsv(products) {
  const cols = ['sku', 'name', 'name_te', 'company', 'brand', 'category', 'sub_category', 'source', 'pack_size', 'mrp', 'dp', 'selling_price', 'pv', 'in_stock', 'is_featured', 'show_on_store', 'image_url'];
  const esc = (v) => {
    let s = v === null || v === undefined ? '' : String(v);
    // Neutralize CSV formula injection when opened in Excel/Sheets
    if (/^[=+\-@\t\r]/.test(s)) {
      s = `'${s}`;
    }
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [
    cols.join(','),
    ...products.map((p) => cols.map((c) => esc(p[c])).join(',')),
  ].join('\n');
}
