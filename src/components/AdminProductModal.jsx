import React, { useMemo, useState } from 'react';
import { X, Upload, Save, Plus } from 'lucide-react';
import { CATEGORY_IMAGES, CATEGORY_LABELS } from '../data/i18n';
import { compressImageFile } from '../utils/format';

const FALLBACK_CATEGORIES = Object.keys(CATEGORY_LABELS);

const EMPTY = {
  sku: '',
  name: '',
  name_te: '',
  company: 'RCM',
  brand: '',
  category: 'Food & Grocery',
  sub_category: '',
  source: 'RCM',
  pack_size: '',
  mrp: '',
  dp: '',
  selling_price: '',
  pv: '',
  image_url: '/images/cat-grains-atta.jpg',
  description: '',
  in_stock: true,
  is_featured: false,
  show_on_store: true,
};

export default function AdminProductModal({
  product,
  companies = [],
  categories = [],
  brands = [],
  onQuickCreateCompany,
  onQuickCreateCategory,
  onQuickCreateBrand,
  onClose,
  onSave,
  t,
  showToast,
}) {
  const isEdit = Boolean(product?.id);
  const companyOptions = useMemo(() => {
    const names = new Set(companies.map((c) => c.name).filter(Boolean));
    if (product?.company) names.add(product.company);
    if (names.size === 0) names.add('RCM');
    return Array.from(names);
  }, [companies, product]);

  const categoryOptions = useMemo(() => {
    const map = new Map();
    for (const c of categories) {
      if (c?.name) map.set(c.name, c);
    }
    if (map.size === 0) {
      for (const name of FALLBACK_CATEGORIES) {
        map.set(name, { name, image_url: CATEGORY_IMAGES[name] || '/images/cat-grains-atta.jpg' });
      }
    }
    if (product?.category && !map.has(product.category)) {
      map.set(product.category, { name: product.category, image_url: CATEGORY_IMAGES[product.category] || '/images/cat-grains-atta.jpg' });
    }
    return Array.from(map.values());
  }, [categories, product]);

  const defaultCatName = categoryOptions[0]?.name || 'Food & Grocery';
  const defaultCompName = companyOptions[0] || 'RCM';
  const [form, setForm] = useState(() =>
    product
      ? {
          ...EMPTY,
          ...product,
          company: product.company || (product.source === 'OTHER' ? 'Other' : 'RCM'),
          brand: product.brand || '',
          mrp: product.mrp ?? '',
          dp: product.dp ?? '',
          selling_price: product.selling_price ?? '',
          pv: product.pv ?? '',
        }
      : { ...EMPTY, company: defaultCompName, category: defaultCatName }
  );

  // Filter brands to those belonging to the selected company (optional!)
  const brandOptions = useMemo(() => {
    const selComp = String(form.company || '').trim().toLowerCase();
    const set = new Set();
    for (const b of brands) {
      if (!b?.name) continue;
      const bComp = String(b.company || (b.source === 'OTHER' ? '' : 'RCM')).trim().toLowerCase();
      if (!selComp || bComp === selComp) {
        set.add(b.name);
      }
    }
    if (form.brand) set.add(form.brand);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [brands, form.company, form.brand]);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [addingComp, setAddingComp] = useState(false);
  const [newCompName, setNewCompName] = useState('');
  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [addingBrand, setAddingBrand] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleQuickAddCompany = async () => {
    const clean = newCompName.trim();
    if (!clean || !onQuickCreateCompany) return;
    try {
      const created = await onQuickCreateCompany({ name: clean, is_active: true });
      const nextComp = created?.name || clean;
      setForm((prev) => ({
        ...prev,
        company: nextComp,
        source: nextComp.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER',
        brand: '',
      }));
      setNewCompName('');
      setAddingComp(false);
    } catch (err) {
      showToast(err.message || 'Could not create company', 'error');
    }
  };

  const handleQuickAddCat = async () => {
    const clean = newCatName.trim();
    if (!clean || !onQuickCreateCategory) return;
    try {
      const created = await onQuickCreateCategory({ name: clean, is_active: true });
      setField('category', created?.name || clean);
      setNewCatName('');
      setAddingCat(false);
    } catch (err) {
      showToast(err.message || 'Could not create category', 'error');
    }
  };

  const handleQuickAddBrand = async () => {
    const clean = newBrandName.trim();
    if (!clean || !onQuickCreateBrand) return;
    try {
      const comp = String(form.company || 'RCM').trim();
      const created = await onQuickCreateBrand({
        name: clean,
        company: comp,
        source: comp.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER',
        is_active: true,
      });
      setField('brand', created?.name || clean);
      setNewBrandName('');
      setAddingBrand(false);
    } catch (err) {
      showToast(err.message || 'Could not create brand', 'error');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 600, 0.78);
      setField('image_url', dataUrl);
      showToast('Photo ready!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not load image', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const cleanCompany = String(form.company || 'RCM').trim();
      await onSave({
        ...form,
        name: form.name.trim(),
        company: cleanCompany,
        source: cleanCompany.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER',
        category: form.category.trim() || 'Food & Grocery',
        brand: form.brand.trim(),
        mrp: Number(form.mrp) || 0,
        dp: Number(form.dp) || Number(form.selling_price) || 0,
        selling_price: Number(form.selling_price) || Number(form.dp) || Number(form.mrp) || 0,
        pv: Number(form.pv) || 0,
        image_url: form.image_url.trim() || CATEGORY_IMAGES[form.category] || '/images/cat-grains-atta.jpg',
      });
      onClose();
    } catch (err) {
      showToast(err.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEdit ? t.editProduct : t.addProduct}</h3>
          <button type="button" className="icon-close" onClick={onClose} aria-label={t.cancel}>
            <X size={18} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field full">
              <label>{t.formImage}</label>
              <div className="image-upload-box">
                <img
                  src={form.image_url || CATEGORY_IMAGES[form.category] || '/images/cat-grains-atta.jpg'}
                  alt="Preview"
                  className="image-preview"
                />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
                    <Upload size={15} />
                    {uploading ? 'Optimizing...' : t.uploadPhoto}
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
                  </label>
                  <input
                    className="input"
                    value={form.image_url.startsWith('data:') ? '' : form.image_url}
                    onChange={(e) => setField('image_url', e.target.value)}
                    placeholder={form.image_url.startsWith('data:') ? 'Uploaded photo attached (enter URL to replace)' : t.formImageUrlPlaceholder}
                  />
                </div>
              </div>
            </div>

            <div className="form-field full">
              <label>{t.formName}</label>
              <input className="input" required value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="e.g. Rice Bran Oil, 1 L" />
            </div>

            <div className="form-field full">
              <label>{t.formNameTe}</label>
              <input className="input" value={form.name_te} onChange={(e) => setField('name_te', e.target.value)} placeholder="ఉదా: రైస్ బ్రాన్ ఆయిల్, 1 లీటర్" />
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <label>{t.formCompany}</label>
                {onQuickCreateCompany && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ border: 'none', padding: '1px 6px', fontSize: '0.74rem', fontWeight: 700, color: '#197b9c', display: 'inline-flex', alignItems: 'center', gap: 2 }}
                    onClick={() => setAddingComp((v) => !v)}
                  >
                    <Plus size={12} /> {t.quickAdd?.replace(/^\+\s*/, '') || 'New'}
                  </button>
                )}
              </div>
              {addingComp ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="input"
                    value={newCompName}
                    onChange={(e) => setNewCompName(e.target.value)}
                    placeholder="e.g. IMC, Modicare, Kandishala"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleQuickAddCompany(); } }}
                    autoFocus
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleQuickAddCompany}>Add</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setAddingComp(false)}>×</button>
                </div>
              ) : (
                <select
                  className="input"
                  value={form.company}
                  onChange={(e) => {
                    const nextComp = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      company: nextComp,
                      source: nextComp.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER',
                      brand: '',
                    }));
                  }}
                >
                  {companyOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <label>{t.formCategory}</label>
                {onQuickCreateCategory && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ border: 'none', padding: '1px 6px', fontSize: '0.74rem', fontWeight: 700, color: '#197b9c', display: 'inline-flex', alignItems: 'center', gap: 2 }}
                    onClick={() => setAddingCat((v) => !v)}
                  >
                    <Plus size={12} /> {t.quickAdd?.replace(/^\+\s*/, '') || 'New'}
                  </button>
                )}
              </div>
              {addingCat ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="input"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New category name"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleQuickAddCat(); } }}
                    autoFocus
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleQuickAddCat}>Add</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setAddingCat(false)}>×</button>
                </div>
              ) : (
                <select
                  className="input"
                  value={form.category}
                  onChange={(e) => {
                    const nextCat = e.target.value;
                    setField('category', nextCat);
                    const catObj = categoryOptions.find((c) => c.name === nextCat);
                    const catImg = catObj?.image_url || CATEGORY_IMAGES[nextCat];
                    if (!isEdit && catImg && !form.image_url.startsWith('data:')) {
                      setField('image_url', catImg);
                    }
                  }}
                >
                  {categoryOptions.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <label>{t.formBrand}</label>
                {onQuickCreateBrand && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ border: 'none', padding: '1px 6px', fontSize: '0.74rem', fontWeight: 700, color: '#197b9c', display: 'inline-flex', alignItems: 'center', gap: 2 }}
                    onClick={() => setAddingBrand((v) => !v)}
                  >
                    <Plus size={12} /> {t.quickAdd?.replace(/^\+\s*/, '') || 'New'}
                  </button>
                )}
              </div>
              {addingBrand ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="input"
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="New brand name"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleQuickAddBrand(); } }}
                    autoFocus
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleQuickAddBrand}>Add</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setAddingBrand(false)}>×</button>
                </div>
              ) : (
                <select className="input" value={form.brand} onChange={(e) => setField('brand', e.target.value)}>
                  <option value="">{t.noBrandOption}</option>
                  {brandOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-field">
              <label>{t.formSubcat}</label>
              <input className="input" value={form.sub_category} onChange={(e) => setField('sub_category', e.target.value)} placeholder="e.g. Cooking Oil, Millets" />
            </div>

            <div className="form-field">
              <label>{t.formPack}</label>
              <input className="input" value={form.pack_size} onChange={(e) => setField('pack_size', e.target.value)} placeholder="e.g. 500 g, 1 L" />
            </div>

            <div className="form-field">
              <label>{t.formSku}</label>
              <input className="input" value={form.sku} onChange={(e) => setField('sku', e.target.value)} placeholder="Auto-generated if empty" />
            </div>

            <div className="form-field">
              <label>{t.formMrp}</label>
              <input className="input" type="number" step="0.01" min="0" value={form.mrp} onChange={(e) => setField('mrp', e.target.value)} />
            </div>

            <div className="form-field">
              <label>{t.formDp}</label>
              <input className="input" type="number" step="0.01" min="0" value={form.dp} onChange={(e) => setField('dp', e.target.value)} />
            </div>

            <div className="form-field">
              <label>{t.formSell}</label>
              <input className="input" type="number" step="0.01" min="0" value={form.selling_price} onChange={(e) => setField('selling_price', e.target.value)} />
            </div>

            <div className="form-field">
              <label>{t.formPv}</label>
              <input className="input" type="number" step="0.01" min="0" value={form.pv} onChange={(e) => setField('pv', e.target.value)} />
            </div>

            <div className="form-field full">
              <label>{t.formDesc}</label>
              <textarea className="textarea" rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Health benefits, ingredients, or usage notes..." />
            </div>

            <div className="form-field full">
              <div className="checkbox-row">
                <label className="checkbox-label">
                  <input type="checkbox" checked={Boolean(form.in_stock)} onChange={(e) => setField('in_stock', e.target.checked)} />
                  {t.formInStock}
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={Boolean(form.is_featured)} onChange={(e) => setField('is_featured', e.target.checked)} />
                  {t.formFeatured}
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={Boolean(form.show_on_store)} onChange={(e) => setField('show_on_store', e.target.checked)} />
                  {t.formVisible}
                </label>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid #e6e2da' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              {t.cancel}
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
              <Save size={17} />
              {saving ? 'Saving...' : t.saveProductBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
