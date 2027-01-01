import React, { useEffect, useState } from 'react';
import { Upload, Save, RotateCcw, Image as ImageIcon, LayoutTemplate, Sparkles, Phone, Award } from 'lucide-react';
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from '../data/siteContent';
import { compressImageFile } from '../utils/format';

export default function AdminContentTab({ settings, onSaveContent, showToast }) {
  const [draft, setDraft] = useState(() => mergeSiteContent(settings.site_content));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setDraft(mergeSiteContent(settings.site_content));
  }, [settings.site_content]);

  const setField = (key, val) => setDraft((prev) => ({ ...prev, [key]: val }));

  const handleShopPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 1000, 0.8);
      setField('hero_image_url', dataUrl);
      showToast('Shop photo ready! Click "Save All Page Content" to publish.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not load image', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveContent(draft);
      showToast('Website content updated live!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not save content', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!window.confirm('Reset all homepage text and shop photo back to defaults?')) return;
    setDraft({ ...DEFAULT_SITE_CONTENT });
    showToast('Defaults restored — click Save to apply.', 'info');
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Section 1: Hero & Shop Photo */}
      <div className="admin-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <ImageIcon size={20} color="#197b9c" />
          <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>Shop Photo &amp; Hero Banner</h2>
        </div>
        <p style={{ margin: '0 0 16px', fontSize: '0.86rem', color: '#566370' }}>
          Upload your real shop photo and edit every heading, button, and caption shown at the top of the homepage.
        </p>

        <div className="form-grid">
          <div className="form-field full">
            <label>Shop Display Photo (Hero Image)</label>
            <div className="image-upload-box">
              <img
                src={draft.hero_image_url || DEFAULT_SITE_CONTENT.hero_image_url}
                alt="Shop preview"
                style={{ width: 150, height: 106, borderRadius: 10, objectFit: 'cover', border: '1px solid #e6e2da', flexShrink: 0 }}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={15} />
                    {uploading ? 'Optimizing...' : 'Upload Shop Photo'}
                    <input type="file" accept="image/*" onChange={handleShopPhotoUpload} hidden />
                  </label>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setField('hero_image_url', DEFAULT_SITE_CONTENT.hero_image_url)}
                  >
                    Use Default Photo
                  </button>
                </div>
                <input
                  className="input"
                  value={draft.hero_image_url?.startsWith('data:') ? '' : draft.hero_image_url || ''}
                  onChange={(e) => setField('hero_image_url', e.target.value)}
                  placeholder={draft.hero_image_url?.startsWith('data:') ? 'Uploaded shop photo attached (paste URL to replace)' : 'Or paste image URL (https://...)'}
                />
              </div>
            </div>
          </div>

          <div className="form-field">
            <label>Top Badge (English)</label>
            <input className="input" value={draft.hero_badge_en} onChange={(e) => setField('hero_badge_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Top Badge (Telugu)</label>
            <input className="input" value={draft.hero_badge_te} onChange={(e) => setField('hero_badge_te', e.target.value)} />
          </div>

          <div className="form-field">
            <label>Headline Part 1 (White, English)</label>
            <input className="input" value={draft.hero_title_1_en} onChange={(e) => setField('hero_title_1_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Headline Part 1 (White, Telugu)</label>
            <input className="input" value={draft.hero_title_1_te} onChange={(e) => setField('hero_title_1_te', e.target.value)} />
          </div>

          <div className="form-field">
            <label>Headline Highlight (Gold, English)</label>
            <input className="input" value={draft.hero_title_gold_en} onChange={(e) => setField('hero_title_gold_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Headline Highlight (Gold, Telugu)</label>
            <input className="input" value={draft.hero_title_gold_te} onChange={(e) => setField('hero_title_gold_te', e.target.value)} />
          </div>

          <div className="form-field">
            <label>Headline Part 2 (Optional, English)</label>
            <input className="input" value={draft.hero_title_2_en} onChange={(e) => setField('hero_title_2_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Headline Part 2 (Optional, Telugu)</label>
            <input className="input" value={draft.hero_title_2_te} onChange={(e) => setField('hero_title_2_te', e.target.value)} />
          </div>

          <div className="form-field full">
            <label>Hero Description (English)</label>
            <textarea className="textarea" rows={2} value={draft.hero_subtitle_en} onChange={(e) => setField('hero_subtitle_en', e.target.value)} />
          </div>
          <div className="form-field full">
            <label>Hero Description (Telugu)</label>
            <textarea className="textarea" rows={2} value={draft.hero_subtitle_te} onChange={(e) => setField('hero_subtitle_te', e.target.value)} />
          </div>

          <div className="form-field">
            <label>Delivery Stat Value (English)</label>
            <input className="input" value={draft.hero_stat_delivery_val_en} onChange={(e) => setField('hero_stat_delivery_val_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Delivery Stat Value (Telugu)</label>
            <input className="input" value={draft.hero_stat_delivery_val_te} onChange={(e) => setField('hero_stat_delivery_val_te', e.target.value)} />
          </div>

          <div className="form-field full">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={Boolean(draft.hero_card_show)}
                onChange={(e) => setField('hero_card_show', e.target.checked)}
              />
              Show caption bar below shop photo (RCM Display Wall + Pickup Center)
            </label>
          </div>
          {draft.hero_card_show && (
            <>
              <div className="form-field">
                <label>Caption Bar Title (English)</label>
                <input className="input" value={draft.hero_card_title_en} onChange={(e) => setField('hero_card_title_en', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Caption Bar Title (Telugu)</label>
                <input className="input" value={draft.hero_card_title_te} onChange={(e) => setField('hero_card_title_te', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Caption Bar Subtitle (English)</label>
                <input className="input" value={draft.hero_card_sub_en} onChange={(e) => setField('hero_card_sub_en', e.target.value)} />
              </div>
              <div className="form-field">
                <label>Caption Bar Subtitle (Telugu)</label>
                <input className="input" value={draft.hero_card_sub_te} onChange={(e) => setField('hero_card_sub_te', e.target.value)} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Section 2: Promise Strip (4 cards below hero) */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Award size={20} color="#dd4765" />
            <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>Promise Cards (4 Highlights Below Hero)</h2>
          </div>
          <label className="checkbox-label">
            <input type="checkbox" checked={Boolean(draft.promise_show)} onChange={(e) => setField('promise_show', e.target.checked)} />
            Show Section
          </label>
        </div>

        <div className="form-grid">
          {[1, 2, 3, 4].map((n) => (
            <React.Fragment key={n}>
              <div className="form-field">
                <label>Card {n} Title (EN)</label>
                <input className="input" value={draft[`p${n}_title_en`]} onChange={(e) => setField(`p${n}_title_en`, e.target.value)} />
              </div>
              <div className="form-field">
                <label>Card {n} Title (TE)</label>
                <input className="input" value={draft[`p${n}_title_te`]} onChange={(e) => setField(`p${n}_title_te`, e.target.value)} />
              </div>
              <div className="form-field">
                <label>Card {n} Subtitle (EN)</label>
                <input className="input" value={draft[`p${n}_sub_en`]} onChange={(e) => setField(`p${n}_sub_en`, e.target.value)} />
              </div>
              <div className="form-field">
                <label>Card {n} Subtitle (TE)</label>
                <input className="input" value={draft[`p${n}_sub_te`]} onChange={(e) => setField(`p${n}_sub_te`, e.target.value)} />
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Section 3: Categories & Catalog Headings */}
      <div className="admin-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <LayoutTemplate size={20} color="#197b9c" />
          <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>Categories &amp; Catalog Headings</h2>
        </div>
        <div className="form-grid">
          <div className="form-field">
            <label>Categories Heading (EN)</label>
            <input className="input" value={draft.cat_heading_en} onChange={(e) => setField('cat_heading_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Categories Heading (TE)</label>
            <input className="input" value={draft.cat_heading_te} onChange={(e) => setField('cat_heading_te', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Categories Subtitle (EN)</label>
            <input className="input" value={draft.cat_sub_en} onChange={(e) => setField('cat_sub_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Categories Subtitle (TE)</label>
            <input className="input" value={draft.cat_sub_te} onChange={(e) => setField('cat_sub_te', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Catalog Heading (EN)</label>
            <input className="input" value={draft.catalog_heading_en} onChange={(e) => setField('catalog_heading_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Catalog Heading (TE)</label>
            <input className="input" value={draft.catalog_heading_te} onChange={(e) => setField('catalog_heading_te', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Catalog Subtitle (EN)</label>
            <input className="input" value={draft.catalog_sub_en} onChange={(e) => setField('catalog_sub_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Catalog Subtitle (TE)</label>
            <input className="input" value={draft.catalog_sub_te} onChange={(e) => setField('catalog_sub_te', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Section 4: Wellness / Story Banner */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={20} color="#4e9a18" />
            <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>Wellness Banner ("Change Your Shopping Style")</h2>
          </div>
          <label className="checkbox-label">
            <input type="checkbox" checked={Boolean(draft.story_show)} onChange={(e) => setField('story_show', e.target.checked)} />
            Show Banner
          </label>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label>Banner Heading (EN)</label>
            <input className="input" value={draft.story_title_en} onChange={(e) => setField('story_title_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Banner Heading (TE)</label>
            <input className="input" value={draft.story_title_te} onChange={(e) => setField('story_title_te', e.target.value)} />
          </div>
          <div className="form-field full">
            <label>Banner Paragraph (EN)</label>
            <textarea className="textarea" rows={2} value={draft.story_body_en} onChange={(e) => setField('story_body_en', e.target.value)} />
          </div>
          <div className="form-field full">
            <label>Banner Paragraph (TE)</label>
            <textarea className="textarea" rows={2} value={draft.story_body_te} onChange={(e) => setField('story_body_te', e.target.value)} />
          </div>

          {[1, 2, 3, 4].map((n) => (
            <React.Fragment key={n}>
              <div className="form-field">
                <label>Tile {n} Title (EN)</label>
                <input className="input" value={draft[`t${n}_title_en`]} onChange={(e) => setField(`t${n}_title_en`, e.target.value)} />
              </div>
              <div className="form-field">
                <label>Tile {n} Title (TE)</label>
                <input className="input" value={draft[`t${n}_title_te`]} onChange={(e) => setField(`t${n}_title_te`, e.target.value)} />
              </div>
              <div className="form-field">
                <label>Tile {n} Subtitle (EN)</label>
                <input className="input" value={draft[`t${n}_sub_en`]} onChange={(e) => setField(`t${n}_sub_en`, e.target.value)} />
              </div>
              <div className="form-field">
                <label>Tile {n} Subtitle (TE)</label>
                <input className="input" value={draft[`t${n}_sub_te`]} onChange={(e) => setField(`t${n}_sub_te`, e.target.value)} />
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Section 5: Contact & Pickup Center Card + Footer */}
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Phone size={20} color="#197b9c" />
            <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>Contact Section, Pickup Card &amp; Footer</h2>
          </div>
          <label className="checkbox-label">
            <input type="checkbox" checked={Boolean(draft.pickup_show)} onChange={(e) => setField('pickup_show', e.target.checked)} />
            Show Pickup Card
          </label>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label>Contact Heading (EN)</label>
            <input className="input" value={draft.contact_heading_en} onChange={(e) => setField('contact_heading_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Contact Heading (TE)</label>
            <input className="input" value={draft.contact_heading_te} onChange={(e) => setField('contact_heading_te', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Contact Subtitle (EN)</label>
            <input className="input" value={draft.contact_sub_en} onChange={(e) => setField('contact_sub_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Contact Subtitle (TE)</label>
            <input className="input" value={draft.contact_sub_te} onChange={(e) => setField('contact_sub_te', e.target.value)} />
          </div>

          <div className="form-field">
            <label>Pickup Info Title (EN)</label>
            <input className="input" value={draft.pickup_title_en} onChange={(e) => setField('pickup_title_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Pickup Info Title (TE)</label>
            <input className="input" value={draft.pickup_title_te} onChange={(e) => setField('pickup_title_te', e.target.value)} />
          </div>
          <div className="form-field full">
            <label>Pickup Info Description (EN)</label>
            <textarea className="textarea" rows={2} value={draft.pickup_body_en} onChange={(e) => setField('pickup_body_en', e.target.value)} />
          </div>
          <div className="form-field full">
            <label>Pickup Info Description (TE)</label>
            <textarea className="textarea" rows={2} value={draft.pickup_body_te} onChange={(e) => setField('pickup_body_te', e.target.value)} />
          </div>

          {[1, 2, 3, 4].map((n) => (
            <React.Fragment key={n}>
              <div className="form-field">
                <label>Bullet {n} (EN)</label>
                <input className="input" value={draft[`pickup_p${n}_en`]} onChange={(e) => setField(`pickup_p${n}_en`, e.target.value)} />
              </div>
              <div className="form-field">
                <label>Bullet {n} (TE)</label>
                <input className="input" value={draft[`pickup_p${n}_te`]} onChange={(e) => setField(`pickup_p${n}_te`, e.target.value)} />
              </div>
            </React.Fragment>
          ))}

          <div className="form-field">
            <label>Footer Copyright (EN)</label>
            <input className="input" value={draft.copyright_en} onChange={(e) => setField('copyright_en', e.target.value)} />
          </div>
          <div className="form-field">
            <label>Footer Copyright (TE)</label>
            <input className="input" value={draft.copyright_te} onChange={(e) => setField('copyright_te', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Save Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 8 }}>
        <button type="button" className="btn btn-outline" onClick={handleReset}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
          <Save size={17} /> {saving ? 'Saving...' : 'Save All Page Content'}
        </button>
      </div>
    </form>
  );
}
