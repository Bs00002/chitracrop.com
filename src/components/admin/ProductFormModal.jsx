import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Eye,
  EyeOff,
  Italic,
  List,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../../utils/api';

const TABS = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'specs', label: 'Technical Specs' },
  { id: 'packaging', label: 'Packaging & Custom Specs' },
  { id: 'content', label: 'Content & Rich Text' },
  { id: 'seo', label: 'SEO Settings' },
];

const FORMULATIONS = ['WP', 'WG', 'SC', 'SL', 'EC', 'Liquid', 'Granules', 'Powder', 'Soluble Powder', 'Suspension'];
const PACKAGING_TYPES = ['Bottle', 'Pouch', 'Bag', 'Box', 'Drum', 'Jar', 'Tin', 'Sachet'];
const UNITS = ['ml', 'L', 'g', 'kg', 'ppm', 'Tablets'];

function slugifyText(str) {
  return (str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function RichTextEditor({ value, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value || '')) {
      ref.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (cmd, arg = null) => {
    document.execCommand(cmd, false, arg);
    if (ref.current) onChange(ref.current.innerHTML);
  };

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          padding: '8px 10px',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <button type="button" onClick={() => exec('bold')} className="ccs-admin-btn" style={{ padding: '4px 8px' }} title="Bold">
          <Bold size={14} />
        </button>
        <button type="button" onClick={() => exec('italic')} className="ccs-admin-btn" style={{ padding: '4px 8px' }} title="Italic">
          <Italic size={14} />
        </button>
        <button type="button" onClick={() => exec('insertUnorderedList')} className="ccs-admin-btn" style={{ padding: '4px 8px' }} title="Bullet List">
          <List size={14} />
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'h3')} className="ccs-admin-btn" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
          H3
        </button>
        <button type="button" onClick={() => exec('removeFormat')} className="ccs-admin-btn" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
          Clear
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={() => ref.current && onChange(ref.current.innerHTML)}
        style={{
          minHeight: 150,
          padding: 12,
          fontSize: '0.88rem',
          lineHeight: 1.6,
          outline: 'none',
          color: '#0f172a',
        }}
      />
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label style={{ display: 'grid', gap: 5, fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>
      <span>{label}</span>
      {children}
      {hint && <span style={{ fontSize: '0.72rem', fontWeight: 500, color: '#64748b' }}>{hint}</span>}
    </label>
  );
}

export default function ProductFormModal({
  modal,
  setModal,
  categories,
  saving,
  onSave,
  onRefresh,
}) {
  const [tab, setTab] = useState('basic');
  if (!modal) return null;

  const d = modal.data;
  const setField = (k, v) => setModal({ ...modal, data: { ...d, [k]: v } });

  const autoGenerateSku = () => {
    const cat = categories.find((c) => String(c.db_id) === String(d.category));
    const prefix = (cat?.code || 'CCS').slice(0, 3).toUpperCase();
    const nameCode = (d.name || 'PROD').replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'PROD';
    const rand = Math.floor(100 + Math.random() * 900);
    setField('sku', `${prefix}-${nameCode}-${rand}`);
  };

  const autoSuggestSeo = () => {
    const cat = categories.find((c) => String(c.db_id) === String(d.category));
    const catName = cat?.short_name || 'Crop Protection';
    const slug = slugifyText(d.name);
    const title = `${d.name || 'Product'} — ${d.technicalName || catName} | Chitra Crop Science`.slice(0, 68);
    const desc = (
      d.overview ||
      `${d.name} by ${d.brand || 'Chitra Crop Science'}${d.composition ? ` (${d.composition})` : ''} for ${d.targetCropsText || 'Indian crops'}. ${d.dose ? `Dosage: ${d.dose}.` : ''}`
    ).slice(0, 158);

    setModal({
      ...modal,
      data: {
        ...d,
        slug: d.slug || slug,
        seo_title: title,
        seo_description: desc,
        focus_keyword: d.focus_keyword || d.name,
        image_alt: d.image_alt || `${d.name} - ${d.brand || 'Chitra Crop Science'}`,
        canonical_url: d.canonical_url || `https://chitracropscience.in/product/${d.slug || slug}`,
        og_title: d.og_title || title,
        og_description: d.og_description || desc,
      },
    });
  };

  const addCustomSpec = () => {
    const list = Array.isArray(d.customSpecs) ? d.customSpecs : [];
    setField('customSpecs', [
      ...list,
      { name: '', value: '', order: list.length + 1, visible: true },
    ]);
  };

  const updateCustomSpec = (idx, key, val) => {
    const list = [...(d.customSpecs || [])];
    list[idx] = { ...list[idx], [key]: val };
    setField('customSpecs', list);
  };

  const removeCustomSpec = (idx) => {
    const list = [...(d.customSpecs || [])];
    list.splice(idx, 1);
    setField('customSpecs', list);
  };

  const submitWithStatus = (e, overrideStatus = null) => {
    e.preventDefault();
    onSave(overrideStatus);
  };

  return (
    <div className="ccs-admin-modal-backdrop" onClick={() => setModal(null)}>
      <div
        className="ccs-admin-modal"
        style={{ maxWidth: 920, width: '96vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a' }}>
              {modal.mode === 'create' ? 'Add Agricultural Product' : `Edit Product: ${d.name}`}
            </h2>
            <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
              SKU: {d.sku || 'Not set'} • Status: {(d.status || 'active').toUpperCase()}
            </span>
          </div>
          <button type="button" onClick={() => setModal(null)} className="ccs-admin-btn">
            <X size={16} />
          </button>
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, borderBottom: '1px solid #e2e8f0', paddingBottom: 10, marginBottom: 16 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`ccs-admin-btn ${tab === t.id ? 'ccs-admin-btn-primary' : ''}`}
              style={{ fontSize: '0.8rem', padding: '7px 12px' }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => submitWithStatus(e)} style={{ display: 'grid', gap: 14 }}>
          {/* TAB 1: BASIC INFO */}
          {tab === 'basic' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <Field label="Product Name *">
                  <input
                    required
                    value={d.name}
                    onChange={(e) => setField('name', e.target.value)}
                    className="ccs-admin-input"
                    placeholder="e.g. Aakraman"
                  />
                </Field>
                <Field label="Product SKU / Code *">
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      required
                      value={d.sku}
                      onChange={(e) => setField('sku', e.target.value)}
                      className="ccs-admin-input"
                      placeholder="e.g. CCS-0001"
                    />
                    <button type="button" onClick={autoGenerateSku} className="ccs-admin-btn" title="Auto-generate SKU">
                      Auto
                    </button>
                  </div>
                </Field>
                <Field label="Brand">
                  <input
                    value={d.brand}
                    onChange={(e) => setField('brand', e.target.value)}
                    className="ccs-admin-input"
                  />
                </Field>
                <Field label="Category *">
                  <select
                    required
                    value={d.category}
                    onChange={(e) => setField('category', e.target.value)}
                    className="ccs-admin-select"
                  >
                    {categories.map((c) => (
                      <option key={c.db_id} value={c.db_id}>
                        {c.short_name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Subcategory">
                  <input
                    value={d.subcategory}
                    onChange={(e) => setField('subcategory', e.target.value)}
                    className="ccs-admin-input"
                    placeholder="e.g. Systemic Fungicide"
                  />
                </Field>
                <Field label="Product Type">
                  <input
                    value={d.product_type}
                    onChange={(e) => setField('product_type', e.target.value)}
                    className="ccs-admin-input"
                    placeholder="e.g. Bio-Stimulant / Insecticide"
                  />
                </Field>
                <Field label="Product Status">
                  <select
                    value={d.status}
                    onChange={(e) => setField('status', e.target.value)}
                    className="ccs-admin-select"
                  >
                    <option value="active">Active (Published)</option>
                    <option value="inactive">Inactive (Hidden)</option>
                    <option value="draft">Draft</option>
                  </select>
                </Field>
                <Field label="Featured Product">
                  <select
                    value={d.featured ? 'yes' : 'no'}
                    onChange={(e) => setField('featured', e.target.value === 'yes')}
                    className="ccs-admin-select"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (Highlight on Storefront)</option>
                  </select>
                </Field>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                <Field label="Primary Product Image" hint={d.image_url ? `Current: ${d.image_url}` : 'Upload PNG/WEBP/JPG'}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setModal({ ...modal, imageFile: e.target.files?.[0] || null })}
                  />
                </Field>
                <Field label="Additional Product Images">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setModal({ ...modal, extraFiles: e.target.files })}
                  />
                </Field>
              </div>

              {modal.extraImages?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {modal.extraImages.map((img) => (
                    <div key={img.id} style={{ position: 'relative', border: '1px solid #d7e0ce', borderRadius: 8, padding: 4 }}>
                      <img src={img.resolved_image} alt={img.alt_text} style={{ width: 56, height: 56, objectFit: 'contain' }} />
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteProductImage(modal.id, img.id);
                          setModal({
                            ...modal,
                            extraImages: modal.extraImages.filter((x) => x.id !== img.id),
                          });
                          onRefresh();
                        }}
                        style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          background: '#dc2626',
                          color: '#fff',
                          borderRadius: '50%',
                          width: 18,
                          height: 18,
                          fontSize: 11,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TECHNICAL SPECS */}
          {tab === 'specs' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <Field label="Technical / Active Name">
                <input value={d.technicalName} onChange={(e) => setField('technicalName', e.target.value)} className="ccs-admin-input" />
              </Field>
              <Field label="Composition / Active Ingredients">
                <input value={d.composition} onChange={(e) => setField('composition', e.target.value)} className="ccs-admin-input" />
              </Field>
              <Field label="Formulation Type">
                <input
                  list="ccs-formulations"
                  value={d.formulation}
                  onChange={(e) => setField('formulation', e.target.value)}
                  className="ccs-admin-input"
                  placeholder="WP, WG, SC, SL, EC, Liquid, Granules..."
                />
                <datalist id="ccs-formulations">
                  {FORMULATIONS.map((f) => <option key={f} value={f} />)}
                </datalist>
              </Field>
              <Field label="Concentration / Strength">
                <input value={d.concentration} onChange={(e) => setField('concentration', e.target.value)} className="ccs-admin-input" placeholder="e.g. 25% WG / 18.5% SC" />
              </Field>
              <Field label="Technical Grade">
                <input value={d.technical_grade} onChange={(e) => setField('technical_grade', e.target.value)} className="ccs-admin-input" placeholder="e.g. Agricultural Grade" />
              </Field>
              <Field label="Physical Appearance">
                <input value={d.physical_appearance} onChange={(e) => setField('physical_appearance', e.target.value)} className="ccs-admin-input" placeholder="e.g. Brown Liquid / White Granules" />
              </Field>
              <Field label="Recommended Dosage">
                <input value={d.dose} onChange={(e) => setField('dose', e.target.value)} className="ccs-admin-input" placeholder="e.g. 2 ml / Liter water" />
              </Field>
              <Field label="Application Method">
                <input value={d.applicationMethod} onChange={(e) => setField('applicationMethod', e.target.value)} className="ccs-admin-input" placeholder="e.g. Foliar Spray / Drip" />
              </Field>
              <Field label="Application Frequency">
                <input value={d.application_frequency} onChange={(e) => setField('application_frequency', e.target.value)} className="ccs-admin-input" placeholder="e.g. Repeat every 12-15 days" />
              </Field>
              <Field label="Shelf Life">
                <input value={d.shelf_life} onChange={(e) => setField('shelf_life', e.target.value)} className="ccs-admin-input" placeholder="e.g. 24 Months" />
              </Field>
              <Field label="Suitable Crops (comma-separated)">
                <input value={d.targetCropsText} onChange={(e) => setField('targetCropsText', e.target.value)} className="ccs-admin-input" />
              </Field>
              <Field label="Target Pests / Diseases (comma-separated)">
                <input value={d.targetPestsText} onChange={(e) => setField('targetPestsText', e.target.value)} className="ccs-admin-input" />
              </Field>
              <Field label="Mode of Action">
                <textarea rows={2} value={d.mode_of_action} onChange={(e) => setField('mode_of_action', e.target.value)} className="ccs-admin-textarea" />
              </Field>
              <Field label="Compatibility">
                <textarea rows={2} value={d.compatibility} onChange={(e) => setField('compatibility', e.target.value)} className="ccs-admin-textarea" />
              </Field>
              <Field label="Precautions / Safety Instructions">
                <textarea rows={2} value={d.precautions} onChange={(e) => setField('precautions', e.target.value)} className="ccs-admin-textarea" />
              </Field>
              <Field label="Storage Instructions">
                <textarea rows={2} value={d.storage_instructions} onChange={(e) => setField('storage_instructions', e.target.value)} className="ccs-admin-textarea" />
              </Field>
            </div>
          )}

          {/* TAB 3: PACKAGING & CUSTOM SPECS */}
          {tab === 'packaging' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                <Field label="Available Pack Sizes (comma-separated)">
                  <input
                    value={d.packSizesText}
                    onChange={(e) => setField('packSizesText', e.target.value)}
                    className="ccs-admin-input"
                    placeholder="100 ml, 250 ml, 500 ml, 1 L"
                  />
                </Field>
                <Field label="Packaging Type">
                  <input
                    list="ccs-pack-types"
                    value={d.packaging_type}
                    onChange={(e) => setField('packaging_type', e.target.value)}
                    className="ccs-admin-input"
                    placeholder="Bottle, Pouch, Bag, Box..."
                  />
                  <datalist id="ccs-pack-types">
                    {PACKAGING_TYPES.map((p) => <option key={p} value={p} />)}
                  </datalist>
                </Field>
                <Field label="Unit of Measurement">
                  <input
                    list="ccs-units"
                    value={d.unit_of_measurement}
                    onChange={(e) => setField('unit_of_measurement', e.target.value)}
                    className="ccs-admin-input"
                    placeholder="ml, L, g, kg"
                  />
                  <datalist id="ccs-units">
                    {UNITS.map((u) => <option key={u} value={u} />)}
                  </datalist>
                </Field>
                <Field label="Stock Quantity (Optional)">
                  <input
                    type="number"
                    min="0"
                    value={d.stock_quantity ?? ''}
                    onChange={(e) => setField('stock_quantity', e.target.value)}
                    className="ccs-admin-input"
                  />
                </Field>
                <Field label="Batch Number (Optional)">
                  <input value={d.batch_number} onChange={(e) => setField('batch_number', e.target.value)} className="ccs-admin-input" />
                </Field>
                <Field label="Manufacturing Date (Optional)">
                  <input value={d.manufacturing_date} onChange={(e) => setField('manufacturing_date', e.target.value)} className="ccs-admin-input" placeholder="YYYY-MM" />
                </Field>
                <Field label="Expiry Date (Optional)">
                  <input value={d.expiry_date} onChange={(e) => setField('expiry_date', e.target.value)} className="ccs-admin-input" placeholder="YYYY-MM" />
                </Field>
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div>
                    <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>Dynamic Custom Specifications</strong>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>Add any extra product-specific technical rows (e.g. pH, Purity, Solubility)</div>
                  </div>
                  <button type="button" onClick={addCustomSpec} className="ccs-admin-btn ccs-admin-btn-primary">
                    <Plus size={14} /> Add Specification
                  </button>
                </div>

                {(d.customSpecs || []).length === 0 ? (
                  <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
                    No custom specifications added yet.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: 8 }}>
                    {(d.customSpecs || []).map((spec, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1.2fr 1.5fr 70px auto auto',
                          gap: 8,
                          alignItems: 'center',
                        }}
                      >
                        <input
                          value={spec.name}
                          onChange={(e) => updateCustomSpec(idx, 'name', e.target.value)}
                          placeholder="Spec Name (e.g. Purity)"
                          className="ccs-admin-input"
                        />
                        <input
                          value={spec.value}
                          onChange={(e) => updateCustomSpec(idx, 'value', e.target.value)}
                          placeholder="Value (e.g. 99% Min)"
                          className="ccs-admin-input"
                        />
                        <input
                          type="number"
                          value={spec.order ?? idx + 1}
                          onChange={(e) => updateCustomSpec(idx, 'order', Number(e.target.value))}
                          className="ccs-admin-input"
                          title="Display Order"
                        />
                        <button
                          type="button"
                          onClick={() => updateCustomSpec(idx, 'visible', !spec.visible)}
                          className="ccs-admin-btn"
                          title={spec.visible !== false ? 'Shown on public page' : 'Hidden on public page'}
                        >
                          {spec.visible !== false ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCustomSpec(idx)}
                          className="ccs-admin-btn ccs-admin-btn-danger"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: CONTENT & RICH TEXT */}
          {tab === 'content' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <Field label="Short Description / Overview">
                <textarea rows={2} value={d.overview} onChange={(e) => setField('overview', e.target.value)} className="ccs-admin-textarea" />
              </Field>
              <Field label="Full Product Description (Rich Text)">
                <RichTextEditor value={d.description} onChange={(html) => setField('description', html)} />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Key Features (one per line)">
                  <textarea rows={3} value={d.keyFeaturesText} onChange={(e) => setField('keyFeaturesText', e.target.value)} className="ccs-admin-textarea" />
                </Field>
                <Field label="Key Benefits (one per line)">
                  <textarea rows={3} value={d.keyBenefitsText} onChange={(e) => setField('keyBenefitsText', e.target.value)} className="ccs-admin-textarea" />
                </Field>
              </div>
              <Field label="Usage Instructions">
                <textarea rows={2} value={d.usage_instructions} onChange={(e) => setField('usage_instructions', e.target.value)} className="ccs-admin-textarea" />
              </Field>
            </div>
          )}

          {/* TAB 5: SEO SETTINGS */}
          {tab === 'seo' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <span style={{ fontSize: '0.82rem', color: '#475569' }}>
                  Configure unique search engine &amp; social sharing metadata for this product.
                </span>
                <button type="button" onClick={autoSuggestSeo} className="ccs-admin-btn">
                  <Sparkles size={14} /> Auto-Suggest SEO
                </button>
              </div>

              {/* Google Search Preview */}
              <div style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: 4 }}>Search Engine Snippet Preview</div>
                <div style={{ fontSize: '0.78rem', color: '#15803d' }}>
                  https://chitracropscience.in/product/{d.slug || slugifyText(d.name) || 'product-slug'}
                </div>
                <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#1d4ed8', margin: '2px 0' }}>
                  {d.seo_title || `${d.name || 'Product Name'} | Chitra Crop Science`}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                  {d.seo_description || d.overview || 'Add a concise meta description summarizing crops, composition, and benefits.'}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <Field label="SEO Page Title">
                  <input value={d.seo_title} onChange={(e) => setField('seo_title', e.target.value)} className="ccs-admin-input" />
                </Field>
                <Field label="SEO URL Slug">
                  <input value={d.slug} onChange={(e) => setField('slug', e.target.value)} className="ccs-admin-input" />
                </Field>
                <Field label="Focus Keyword">
                  <input value={d.focus_keyword} onChange={(e) => setField('focus_keyword', e.target.value)} className="ccs-admin-input" />
                </Field>
                <Field label="Secondary Keywords">
                  <input value={d.secondary_keywords} onChange={(e) => setField('secondary_keywords', e.target.value)} className="ccs-admin-input" />
                </Field>
                <Field label="Image Alt Text">
                  <input value={d.image_alt} onChange={(e) => setField('image_alt', e.target.value)} className="ccs-admin-input" />
                </Field>
                <Field label="Canonical URL">
                  <input value={d.canonical_url} onChange={(e) => setField('canonical_url', e.target.value)} className="ccs-admin-input" placeholder="https://chitracropscience.in/product/..." />
                </Field>
              </div>
              <Field label="SEO Meta Description">
                <textarea rows={2} value={d.seo_description} onChange={(e) => setField('seo_description', e.target.value)} className="ccs-admin-textarea" />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Social Sharing Title (OG Title)">
                  <input value={d.og_title} onChange={(e) => setField('og_title', e.target.value)} className="ccs-admin-input" />
                </Field>
                <Field label="Social Sharing Description (OG Description)">
                  <input value={d.og_description} onChange={(e) => setField('og_description', e.target.value)} className="ccs-admin-input" />
                </Field>
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
            <button type="button" onClick={() => setModal(null)} className="ccs-admin-btn">
              Cancel
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                disabled={saving}
                onClick={(e) => submitWithStatus(e, 'draft')}
                className="ccs-admin-btn"
              >
                Save as Draft
              </button>
              <button
                type="submit"
                disabled={saving}
                className="ccs-admin-btn ccs-admin-btn-primary"
              >
                {saving ? 'Saving...' : modal.mode === 'create' ? 'Save & Publish' : 'Update Product'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
