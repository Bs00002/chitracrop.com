import { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import { api } from '../../utils/api';

export default function ProductImportExportModal({
  open,
  onClose,
  categories,
  brands,
  selectedIds,
  onRefresh,
  notify,
}) {
  const [tab, setTab] = useState('export');
  const [expScope, setExpScope] = useState(selectedIds.length > 0 ? 'selected' : 'all');
  const [expCat, setExpCat] = useState(categories[0]?.db_id || '');
  const [expBrand, setExpBrand] = useState(brands[0] || '');
  const [expFormat, setExpFormat] = useState('xlsx');
  const [exporting, setExporting] = useState(false);

  const [impFile, setImpFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [updateExisting, setUpdateExisting] = useState(false);
  const [loadingImp, setLoadingImp] = useState(false);

  if (!open) return null;

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({ file_format: expFormat, scope: expScope });
      if (expScope === 'selected') params.set('ids', selectedIds.join(','));
      if (expScope === 'category') params.set('category', expCat);
      if (expScope === 'brand') params.set('brand', expBrand);
      await api.downloadBlob(
        `/api/admin/products/export/?${params.toString()}`,
        `chitra-products-${expScope}.${expFormat}`
      );
      notify(`Exported products (${expFormat.toUpperCase()})`);
    } catch (err) {
      notify(err.message || 'Export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleTemplate = async (fmt) => {
    try {
      await api.downloadBlob(
        `/api/admin/products/import-template/?file_format=${fmt}`,
        `chitra-products-import-template.${fmt}`
      );
    } catch (err) {
      notify(err.message || 'Could not download template', 'error');
    }
  };

  const handlePreview = async () => {
    if (!impFile) return;
    setLoadingImp(true);
    try {
      const fd = new FormData();
      fd.append('file', impFile);
      const res = await api.previewProductImport(fd);
      setPreview(res);
    } catch (err) {
      notify(err.message || 'Preview failed', 'error');
    } finally {
      setLoadingImp(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!preview?.rows?.length) return;
    setLoadingImp(true);
    try {
      const res = await api.confirmProductImport({
        rows: preview.rows,
        update_existing: updateExisting,
      });
      notify(`Import complete: ${res.created} created, ${res.updated} updated, ${res.skipped} skipped`);
      setPreview(null);
      setImpFile(null);
      await onRefresh();
      onClose();
    } catch (err) {
      notify(err.message || 'Import commit failed', 'error');
    } finally {
      setLoadingImp(false);
    }
  };

  return (
    <div className="ccs-admin-modal-backdrop" onClick={onClose}>
      <div
        className="ccs-admin-modal"
        style={{ maxWidth: 820, width: '95vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileSpreadsheet size={20} color="#15803d" /> Product Import &amp; Export
          </h2>
          <button type="button" onClick={onClose} className="ccs-admin-btn">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #e2e8f0', paddingBottom: 10, marginBottom: 16 }}>
          <button
            type="button"
            onClick={() => setTab('export')}
            className={`ccs-admin-btn ${tab === 'export' ? 'ccs-admin-btn-primary' : ''}`}
          >
            <Download size={14} /> Export Products
          </button>
          <button
            type="button"
            onClick={() => setTab('import')}
            className={`ccs-admin-btn ${tab === 'import' ? 'ccs-admin-btn-primary' : ''}`}
          >
            <Upload size={14} /> Import CSV / Excel
          </button>
        </div>

        {tab === 'export' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <label style={{ display: 'grid', gap: 5, fontSize: '0.82rem', fontWeight: 700 }}>
                <span>Export Scope</span>
                <select value={expScope} onChange={(e) => setExpScope(e.target.value)} className="ccs-admin-select">
                  <option value="all">All Products</option>
                  <option value="selected" disabled={selectedIds.length === 0}>
                    Selected Products ({selectedIds.length})
                  </option>
                  <option value="category">By Category</option>
                  <option value="brand">By Brand</option>
                  <option value="active">Active Products Only</option>
                  <option value="inactive">Inactive / Draft Products</option>
                </select>
              </label>

              <label style={{ display: 'grid', gap: 5, fontSize: '0.82rem', fontWeight: 700 }}>
                <span>File Format</span>
                <select value={expFormat} onChange={(e) => setExpFormat(e.target.value)} className="ccs-admin-select">
                  <option value="xlsx">Excel (.xlsx)</option>
                  <option value="csv">CSV (.csv)</option>
                </select>
              </label>
            </div>

            {expScope === 'category' && (
              <label style={{ display: 'grid', gap: 5, fontSize: '0.82rem', fontWeight: 700 }}>
                <span>Select Category</span>
                <select value={expCat} onChange={(e) => setExpCat(e.target.value)} className="ccs-admin-select">
                  {categories.map((c) => (
                    <option key={c.db_id} value={c.db_id}>{c.short_name}</option>
                  ))}
                </select>
              </label>
            )}

            {expScope === 'brand' && (
              <label style={{ display: 'grid', gap: 5, fontSize: '0.82rem', fontWeight: 700 }}>
                <span>Select Brand</span>
                <select value={expBrand} onChange={(e) => setExpBrand(e.target.value)} className="ccs-admin-select">
                  {brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </label>
            )}

            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
              Exports all product info, technical specifications, packaging, SEO fields, and custom specifications (`custom_specs_json`).
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={handleExport} disabled={exporting} className="ccs-admin-btn ccs-admin-btn-primary">
                <Download size={15} /> {exporting ? 'Exporting...' : `Download ${expFormat.toUpperCase()}`}
              </button>
            </div>
          </div>
        )}

        {tab === 'import' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between', padding: 12, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.82rem', color: '#334155' }}>
                Download a sample template with all required &amp; optional columns:
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => handleTemplate('xlsx')} className="ccs-admin-btn">
                  <Download size={14} /> Sample .XLSX
                </button>
                <button type="button" onClick={() => handleTemplate('csv')} className="ccs-admin-btn">
                  <Download size={14} /> Sample .CSV
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input
                type="file"
                accept=".csv,.xlsx"
                onChange={(e) => {
                  setImpFile(e.target.files?.[0] || null);
                  setPreview(null);
                }}
              />
              <button
                type="button"
                disabled={!impFile || loadingImp}
                onClick={handlePreview}
                className="ccs-admin-btn ccs-admin-btn-primary"
              >
                {loadingImp ? 'Validating...' : 'Preview & Validate'}
              </button>
            </div>

            {preview && (
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.82rem' }}>
                  <span className="ccs-admin-badge">Total Rows: {preview.total_rows}</span>
                  <span className="ccs-admin-badge" style={{ background: '#dcfce7', color: '#15803d' }}>
                    Valid: {preview.valid_count} (Create: {preview.create_count}, Update: {preview.update_count})
                  </span>
                  {preview.error_count > 0 && (
                    <span className="ccs-admin-badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                      Errors: {preview.error_count}
                    </span>
                  )}
                </div>

                {preview.update_count > 0 && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: '#92400e', background: '#fffbeb', padding: '8px 12px', borderRadius: 8, border: '1px solid #fde68a' }}>
                    <input
                      type="checkbox"
                      checked={updateExisting}
                      onChange={(e) => setUpdateExisting(e.target.checked)}
                    />
                    <span>
                      <strong>{preview.update_count}</strong> row(s) match existing SKUs. Check this box to confirm updating existing products (unchecked = skip existing SKUs).
                    </span>
                  </label>
                )}

                <div style={{ maxHeight: 260, overflow: 'auto', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                  <table className="ccs-admin-table">
                    <thead>
                      <tr>
                        <th>Row</th>
                        <th>SKU</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Action</th>
                        <th>Validation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((r) => (
                        <tr key={r.row_num}>
                          <td>{r.row_num}</td>
                          <td><code>{r.data.sku || '—'}</code></td>
                          <td>{r.data.name || '—'}</td>
                          <td>{r.data.category_code || '—'}</td>
                          <td>
                            <span className="ccs-admin-badge">
                              {r.action === 'update' ? 'Update by SKU' : 'Create'}
                            </span>
                          </td>
                          <td>
                            {r.valid ? (
                              <span style={{ color: '#15803d', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 700 }}>
                                <CheckCircle2 size={14} /> Ready
                              </span>
                            ) : (
                              <span style={{ color: '#dc2626', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 600 }}>
                                <AlertCircle size={14} /> {r.errors.join('; ')}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button
                    type="button"
                    disabled={preview.valid_count === 0 || loadingImp}
                    onClick={handleConfirmImport}
                    className="ccs-admin-btn ccs-admin-btn-primary"
                  >
                    {loadingImp ? 'Importing...' : `Confirm Import (${preview.valid_count} valid rows)`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
