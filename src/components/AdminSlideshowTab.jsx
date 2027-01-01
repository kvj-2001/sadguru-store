import React, { useEffect, useState } from 'react';
import {
  Upload,
  Plus,
  Save,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Images,
  Edit3,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from '../data/siteContent';
import { compressImageFile } from '../utils/format';

export default function AdminSlideshowTab({ settings, onSaveContent, showToast }) {
  const [content, setContent] = useState(() => mergeSiteContent(settings.site_content));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);

  useEffect(() => {
    setContent(mergeSiteContent(settings.site_content));
  }, [settings.site_content]);

  const slides = content.slideshow_slides || [];

  const setSlides = (nextSlides) => {
    const normalized = nextSlides.map((s, idx) => ({ ...s, sort_order: idx + 1 }));
    setContent((prev) => ({ ...prev, slideshow_slides: normalized }));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await onSaveContent(content);
      showToast('Slideshow saved and updated live!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not save slideshow', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!window.confirm('Restore the 4 default sample slides?')) return;
    setContent((prev) => ({
      ...prev,
      slideshow_show: true,
      slideshow_layout: 'wide',
      slideshow_interval_ms: 4000,
      slideshow_autoplay: true,
      slideshow_slides: [...DEFAULT_SITE_CONTENT.slideshow_slides],
    }));
    showToast('Sample slides restored — click Save Slideshow to publish.', 'info');
  };

  const handleMove = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setSlides(copy);
  };

  const handleToggleActive = (idx) => {
    const copy = slides.map((s, i) => (i === idx ? { ...s, is_active: !s.is_active } : s));
    setSlides(copy);
  };

  const handleDeleteSlide = (idx) => {
    if (!window.confirm('Remove this slide from the slideshow?')) return;
    setSlides(slides.filter((_, i) => i !== idx));
  };

  const handleUploadNewSlide = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 960, 0.78);
      if (editingSlide) {
        setEditingSlide((prev) => ({ ...prev, image_url: dataUrl }));
      } else {
        setEditingSlide({
          id: `slide-${Date.now()}`,
          image_url: dataUrl,
          title_en: '',
          title_te: '',
          subtitle_en: '',
          subtitle_te: '',
          link_url: '#catalog',
          sort_order: slides.length + 1,
          is_active: true,
          isNew: true,
        });
      }
      showToast('Image ready! Click "Apply Slide" then "Save Slideshow".', 'success');
    } catch (err) {
      showToast(err.message || 'Could not load image', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleApplySlide = (e) => {
    e.preventDefault();
    if (!editingSlide?.image_url?.trim()) {
      showToast('Please upload an image or paste an image URL.', 'error');
      return;
    }
    const clean = {
      id: editingSlide.id || `slide-${Date.now()}`,
      image_url: editingSlide.image_url.trim(),
      title_en: (editingSlide.title_en || '').trim(),
      title_te: (editingSlide.title_te || '').trim(),
      subtitle_en: (editingSlide.subtitle_en || '').trim(),
      subtitle_te: (editingSlide.subtitle_te || '').trim(),
      link_url: (editingSlide.link_url || '').trim(),
      sort_order: editingSlide.sort_order || slides.length + 1,
      is_active: editingSlide.is_active !== false,
    };
    if (editingSlide.isNew) {
      setSlides([...slides, clean]);
    } else {
      setSlides(slides.map((s) => (s.id === clean.id ? clean : s)));
    }
    setEditingSlide(null);
    showToast('Slide updated — click "Save Slideshow" to publish.', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Settings Panel */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Images size={20} color="#197b9c" />
              <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.18rem' }}>Homepage Slideshow (Above Shop by Category)</h2>
            </div>
            <p style={{ margin: '3px 0 0', fontSize: '0.86rem', color: '#566370' }}>
              Upload promotional banners, shop photos, or featured product images. Reorder slides anytime with Up / Down buttons.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-rose btn-sm"
              onClick={() =>
                setEditingSlide({
                  id: `slide-${Date.now()}`,
                  image_url: '',
                  title_en: '',
                  title_te: '',
                  subtitle_en: '',
                  subtitle_te: '',
                  link_url: '#catalog',
                  sort_order: slides.length + 1,
                  is_active: true,
                  isNew: true,
                })
              }
            >
              <Plus size={15} /> Add Slide
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveAll} disabled={saving}>
              <Save size={15} /> {saving ? 'Saving...' : 'Save Slideshow'}
            </button>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label>Slideshow Layout</label>
            <select
              className="input"
              value={content.slideshow_layout || 'wide'}
              onChange={(e) => setContent((prev) => ({ ...prev, slideshow_layout: e.target.value }))}
            >
              <option value="wide">Rectangle — Wide Banner (16:7, Recommended)</option>
              <option value="standard">Rectangle — Standard (16:9)</option>
              <option value="square">Square Card (1:1 Centered)</option>
            </select>
          </div>

          <div className="form-field">
            <label>Auto-Play Interval</label>
            <select
              className="input"
              value={Number(content.slideshow_interval_ms) || 4000}
              onChange={(e) => setContent((prev) => ({ ...prev, slideshow_interval_ms: Number(e.target.value) }))}
            >
              <option value={3000}>Every 3 seconds (Fast)</option>
              <option value={4000}>Every 4 seconds (Balanced)</option>
              <option value={5000}>Every 5 seconds (Comfortable)</option>
              <option value={7000}>Every 7 seconds (Slow)</option>
            </select>
          </div>

          <div className="form-field full">
            <div className="checkbox-row" style={{ paddingTop: 2 }}>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={Boolean(content.slideshow_show)}
                  onChange={(e) => setContent((prev) => ({ ...prev, slideshow_show: e.target.checked }))}
                />
                Show Slideshow on Storefront
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={Boolean(content.slideshow_autoplay)}
                  onChange={(e) => setContent((prev) => ({ ...prev, slideshow_autoplay: e.target.checked }))}
                />
                Auto-advance slides automatically
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Slides List */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <h3 style={{ margin: 0, color: '#0d4a85' }}>Slides ({slides.length})</h3>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
            <RotateCcw size={14} /> Restore Sample Slides
          </button>
        </div>

        <div className="table-scroll">
          <table className="admin-table" style={{ minWidth: 680 }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Slide Preview</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {slides.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: '#7c8996' }}>
                    No slides yet. Click <strong>Add Slide</strong> to upload your first banner.
                  </td>
                </tr>
              ) : (
                slides.map((s, idx) => (
                  <tr key={s.id || idx}>
                    <td style={{ fontWeight: 800, color: '#0d4a85' }}>{idx + 1}</td>
                    <td>
                      <div className="table-product" style={{ maxWidth: 380 }}>
                        <img
                          src={s.image_url}
                          alt={s.title_en || `Slide ${idx + 1}`}
                          style={{ width: 96, height: 56, borderRadius: 8, objectFit: 'cover', flexShrink: 0, background: '#f5f3ee', border: '1px solid #e6e2da' }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, color: '#1c242b' }}>
                            {s.title_en || <em style={{ color: '#7c8996' }}>Image only (no caption)</em>}
                          </div>
                          {s.subtitle_en && (
                            <div style={{ fontSize: '0.76rem', color: '#566370' }}>{s.subtitle_en}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '5px 8px' }}
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          title="Move Up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '5px 8px' }}
                          disabled={idx === slides.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          title="Move Down"
                        >
                          <ArrowDown size={14} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`toggle-pill ${s.is_active !== false ? 'on' : 'off'}`}
                        onClick={() => handleToggleActive(idx)}
                      >
                        {s.is_active !== false ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setEditingSlide({ ...s, isNew: false })}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => handleDeleteSlide(idx)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button type="button" className="btn btn-primary" onClick={handleSaveAll} disabled={saving}>
            <Save size={17} /> {saving ? 'Saving...' : 'Save Slideshow Changes'}
          </button>
        </div>
      </div>

      {/* Edit / Add Slide Modal */}
      {editingSlide && (
        <div className="backdrop" onClick={() => setEditingSlide(null)} role="dialog" aria-modal="true">
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 580 }}>
            <div className="modal-header">
              <h3>{editingSlide.isNew ? 'Add Slideshow Slide' : 'Edit Slide'}</h3>
              <button type="button" className="icon-close" onClick={() => setEditingSlide(null)}>
                <X size={18} />
              </button>
            </div>
            <form className="modal-body" onSubmit={handleApplySlide}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Slide Image *</label>
                  <div className="image-upload-box">
                    {editingSlide.image_url ? (
                      <img
                        src={editingSlide.image_url}
                        alt="Slide preview"
                        style={{ width: 140, height: 84, borderRadius: 8, objectFit: 'cover', border: '1px solid #e6e2da', flexShrink: 0 }}
                      />
                    ) : (
                      <div
                        style={{ width: 140, height: 84, borderRadius: 8, background: '#f5f3ee', border: '1px solid #e6e2da', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c8996', fontSize: '0.78rem', flexShrink: 0 }}
                      >
                        No Image
                      </div>
                    )}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <label className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
                        <Upload size={15} /> {uploading ? 'Optimizing...' : 'Upload Image'}
                        <input type="file" accept="image/*" onChange={handleUploadNewSlide} hidden />
                      </label>
                      <input
                        className="input"
                        value={editingSlide.image_url?.startsWith('data:') ? '' : editingSlide.image_url || ''}
                        onChange={(e) => setEditingSlide((prev) => ({ ...prev, image_url: e.target.value }))}
                        placeholder={editingSlide.image_url?.startsWith('data:') ? 'Uploaded image attached (paste URL to replace)' : 'Or paste image URL (https://...)'}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-field">
                  <label>Title (English - optional)</label>
                  <input
                    className="input"
                    value={editingSlide.title_en || ''}
                    onChange={(e) => setEditingSlide((prev) => ({ ...prev, title_en: e.target.value }))}
                    placeholder="Leave blank for clean image only"
                  />
                </div>
                <div className="form-field">
                  <label>Title (Telugu - optional)</label>
                  <input
                    className="input"
                    value={editingSlide.title_te || ''}
                    onChange={(e) => setEditingSlide((prev) => ({ ...prev, title_te: e.target.value }))}
                  />
                </div>

                <div className="form-field">
                  <label>Subtitle (English - optional)</label>
                  <input
                    className="input"
                    value={editingSlide.subtitle_en || ''}
                    onChange={(e) => setEditingSlide((prev) => ({ ...prev, subtitle_en: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Subtitle (Telugu - optional)</label>
                  <input
                    className="input"
                    value={editingSlide.subtitle_te || ''}
                    onChange={(e) => setEditingSlide((prev) => ({ ...prev, subtitle_te: e.target.value }))}
                  />
                </div>

                <div className="form-field">
                  <label>Click Link (optional)</label>
                  <input
                    className="input"
                    value={editingSlide.link_url || ''}
                    onChange={(e) => setEditingSlide((prev) => ({ ...prev, link_url: e.target.value }))}
                    placeholder="#catalog or https://..."
                  />
                </div>
                <div className="form-field" style={{ justifyContent: 'flex-end' }}>
                  <label className="checkbox-label" style={{ paddingBottom: 8 }}>
                    <input
                      type="checkbox"
                      checked={editingSlide.is_active !== false}
                      onChange={(e) => setEditingSlide((prev) => ({ ...prev, is_active: e.target.checked }))}
                    />
                    Active on Storefront
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid #e6e2da' }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditingSlide(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  Apply Slide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
