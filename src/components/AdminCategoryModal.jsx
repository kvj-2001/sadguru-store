import React, { useState } from 'react';
import { X, Upload, Save } from 'lucide-react';
import { compressImageFile } from '../utils/format';

const EMPTY = {
  name: '',
  name_te: '',
  description: '',
  image_url: '/images/cat-grains-atta.jpg',
  sort_order: 0,
  is_active: true,
};

export default function AdminCategoryModal({ category, onClose, onSave, t, showToast, defaultOrder = 0 }) {
  const isEdit = Boolean(category?.id);
  const [form, setForm] = useState(() =>
    category
      ? {
          ...EMPTY,
          ...category,
          sort_order: category.sort_order ?? 0,
        }
      : { ...EMPTY, sort_order: defaultOrder }
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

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
      showToast('Category name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        name_te: form.name_te.trim(),
        description: form.description.trim(),
        image_url: form.image_url.trim() || '/images/cat-grains-atta.jpg',
        sort_order: Number(form.sort_order) || 0,
        is_active: Boolean(form.is_active),
      });
      onClose();
    } catch (err) {
      showToast(err.message || 'Could not save category', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h3>{isEdit ? t.editCategory : t.addCategory}</h3>
          <button type="button" className="icon-close" onClick={onClose} aria-label={t.cancel}>
            <X size={18} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field full">
              <label>{t.categoryImage}</label>
              <div className="image-upload-box">
                <img
                  src={form.image_url || '/images/cat-grains-atta.jpg'}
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
              <label>{t.categoryNameEn}</label>
              <input
                className="input"
                required
                autoFocus
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. Organic Millets"
              />
            </div>

            <div className="form-field full">
              <label>{t.categoryNameTe}</label>
              <input
                className="input"
                value={form.name_te}
                onChange={(e) => setField('name_te', e.target.value)}
                placeholder="ఉదా: సేంద్రీయ చిరుధాన్యాలు"
              />
            </div>

            <div className="form-field">
              <label>{t.categoryOrder}</label>
              <input
                className="input"
                type="number"
                value={form.sort_order}
                onChange={(e) => setField('sort_order', e.target.value)}
              />
            </div>

            <div className="form-field" style={{ justifyContent: 'flex-end' }}>
              <label className="checkbox-label" style={{ paddingBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={Boolean(form.is_active)}
                  onChange={(e) => setField('is_active', e.target.checked)}
                />
                {t.categoryActive}
              </label>
            </div>

            <div className="form-field full">
              <label>{t.formDesc}</label>
              <textarea
                className="textarea"
                rows={2}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Optional short note about this category..."
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid #e6e2da' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              {t.cancel}
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
              <Save size={17} />
              {saving ? 'Saving...' : t.savePrice}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
