import React, { useState } from 'react';
import { X, Upload, Save } from 'lucide-react';
import { compressImageFile } from '../utils/format';

const EMPTY = {
  name: '',
  name_te: '',
  description: '',
  logo_url: '',
  sort_order: 0,
  is_active: true,
};

export default function AdminCompanyModal({ company, onClose, onSave, t, showToast, defaultOrder = 0 }) {
  const isEdit = Boolean(company?.id);
  const [form, setForm] = useState(() =>
    company
      ? {
          ...EMPTY,
          ...company,
          sort_order: company.sort_order ?? 0,
        }
      : { ...EMPTY, sort_order: defaultOrder }
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 400, 0.8);
      setField('logo_url', dataUrl);
      showToast('Logo ready!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not load logo', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Company name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        name_te: form.name_te.trim(),
        description: form.description.trim(),
        logo_url: form.logo_url.trim(),
        sort_order: Number(form.sort_order) || 0,
        is_active: Boolean(form.is_active),
      });
      onClose();
    } catch (err) {
      showToast(err.message || 'Could not save company', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h3>{isEdit ? t.editCompany : t.addCompany}</h3>
          <button type="button" className="icon-close" onClick={onClose} aria-label={t.cancel}>
            <X size={18} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field full">
              <label>{t.companyLogo}</label>
              <div className="image-upload-box">
                {form.logo_url ? (
                  <img src={form.logo_url} alt="Logo preview" className="image-preview" style={{ objectFit: 'contain', padding: 6 }} />
                ) : (
                  <div
                    className="image-preview"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem', color: '#0d4a85', background: '#e8f4f8' }}
                  >
                    {(form.name || 'CO').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={15} />
                      {uploading ? 'Optimizing...' : t.uploadPhoto}
                      <input type="file" accept="image/*" onChange={handleLogoUpload} hidden />
                    </label>
                    {form.logo_url && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setField('logo_url', '')}>
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    className="input"
                    value={form.logo_url.startsWith('data:') ? '' : form.logo_url}
                    onChange={(e) => setField('logo_url', e.target.value)}
                    placeholder={form.logo_url.startsWith('data:') ? 'Uploaded logo attached (enter URL to replace)' : t.formImageUrlPlaceholder}
                  />
                </div>
              </div>
            </div>

            <div className="form-field full">
              <label>{t.companyNameEn}</label>
              <input
                className="input"
                required
                autoFocus
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. RCM, IMC, Modicare, Kandishala, Prabhakar Millets"
              />
            </div>

            <div className="form-field full">
              <label>{t.companyNameTe}</label>
              <input
                className="input"
                value={form.name_te}
                onChange={(e) => setField('name_te', e.target.value)}
                placeholder="ఉదా: మోడికేర్, కందిశాల"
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
                {t.companyActive}
              </label>
            </div>

            <div className="form-field full">
              <label>{t.formDesc}</label>
              <textarea
                className="textarea"
                rows={2}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Optional short note about this company..."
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
