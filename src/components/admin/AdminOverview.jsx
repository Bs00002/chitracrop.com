import {
  Activity,
  BookOpen,
  FolderPlus,
  Image as ImageIcon,
  Package,
  Plus,
  Video,
} from 'lucide-react';

export default function AdminOverview({
  stats,
  onNavigate,
  onQuickAddProduct,
  onQuickAddCategory,
  onQuickAddArticle,
  onQuickAddVideo,
}) {
  const c = stats?.counts || {};
  const byCat = stats?.products_by_category || [];
  const maxCat = Math.max(1, ...byCat.map((x) => x.count || 0));

  const kpis = [
    { id: 'products', label: 'Total Products', val: c.products ?? 0, icon: Package, bg: '#dcfce7', fg: '#15803d' },
    { id: 'categories', label: 'Total Categories', val: c.categories ?? 0, icon: FolderPlus, bg: '#dbeafe', fg: '#1d4ed8' },
    { id: 'articles', label: 'Blog / Articles', val: c.articles ?? 0, icon: BookOpen, bg: '#f3e8ff', fg: '#7e22ce' },
    { id: 'videos', label: 'Videos & Reels', val: c.videos ?? 0, icon: Video, bg: '#ffe4e6', fg: '#be123c' },
    { id: 'photos', label: 'Gallery Images', val: c.gallery_photos ?? 0, icon: ImageIcon, bg: '#e0f2fe', fg: '#0369a1' },
  ];

  const mediaTotal = Math.max(1, (c.products || 0) + (c.articles || 0) + (c.videos || 0) + (c.gallery_photos || 0));

  return (
    <div>
      {/* Quick Actions Bar */}
      <div className="ccs-admin-help-bar" style={{ borderRadius: 14, borderColor: '#e5e7eb', background: '#ffffff' }}>
        <span style={{ color: '#334155' }}>
          <strong>Quick Actions:</strong> Jump straight to common operations
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" onClick={onQuickAddProduct} className="ccs-admin-btn ccs-admin-btn-primary">
            <Plus size={14} /> Add Product
          </button>
          <button type="button" onClick={onQuickAddCategory} className="ccs-admin-btn">
            <Plus size={14} /> Add Category
          </button>
          <button type="button" onClick={onQuickAddArticle} className="ccs-admin-btn">
            <Plus size={14} /> Write Blog
          </button>
          <button type="button" onClick={onQuickAddVideo} className="ccs-admin-btn">
            <Plus size={14} /> Add Video
          </button>
          <button type="button" onClick={() => onNavigate('photos')} className="ccs-admin-btn">
            <Plus size={14} /> Upload Gallery
          </button>
        </div>
      </div>

      {/* Enterprise Stat Cards */}
      <div className="ccs-adm-stat-grid">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.id}
              type="button"
              onClick={() => onNavigate(k.id)}
              className="ccs-adm-stat-card"
            >
              <div>
                <div className="ccs-adm-stat-val">{k.val}</div>
                <div className="ccs-adm-stat-lbl">{k.label}</div>
              </div>
              <div className="ccs-adm-stat-icon" style={{ background: k.bg, color: k.fg }}>
                <Icon size={22} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Charts & Analytics */}
      <div className="ccs-admin-charts">
        <div className="ccs-admin-panel">
          <h3 style={{ margin: '0 0 16px', fontSize: '1rem', color: '#0f172a' }}>Products by Category</h3>
          {byCat.map((cat) => (
            <div key={cat.code} className="ccs-admin-bar-row">
              <span style={{ fontWeight: 600, fontSize: '0.82rem', color: '#334155' }}>{cat.short_name}</span>
              <div className="ccs-admin-bar-track">
                <div
                  className="ccs-admin-bar-fill"
                  style={{
                    width: `${Math.round(((cat.count || 0) / maxCat) * 100)}%`,
                    background: cat.accent || '#16a34a',
                  }}
                />
              </div>
              <strong style={{ textAlign: 'right', color: '#0f172a' }}>{cat.count}</strong>
            </div>
          ))}
        </div>

        <div className="ccs-admin-panel">
          <h3 style={{ margin: '0 0 16px', fontSize: '1rem', color: '#0f172a' }}>Catalogue &amp; Media Distribution</h3>
          {[
            { label: 'Active Products', count: c.products || 0, color: '#16a34a' },
            { label: 'Categories', count: c.categories || 0, color: '#2563eb' },
            { label: 'Blog / Articles', count: c.articles || 0, color: '#7e22ce' },
            { label: 'Videos & Reels', count: c.videos || 0, color: '#e11d48' },
            { label: 'Gallery Images', count: c.gallery_photos || 0, color: '#0284c7' },
          ].map((row) => (
            <div key={row.label} className="ccs-admin-bar-row">
              <span style={{ fontWeight: 600, fontSize: '0.82rem', color: '#334155' }}>{row.label}</span>
              <div className="ccs-admin-bar-track">
                <div
                  className="ccs-admin-bar-fill"
                  style={{
                    width: `${Math.max(4, Math.round((row.count / mediaTotal) * 100))}%`,
                    background: row.color,
                  }}
                />
              </div>
              <strong style={{ textAlign: 'right', color: '#0f172a' }}>{row.count}</strong>
            </div>
          ))}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #f1f5f9', fontSize: '0.82rem', color: '#64748b' }}>
            Live counts synced directly with the Chitra Django SQLite database.
          </div>
        </div>
      </div>

      {/* Recently Added Products & Recent Admin Activities */}
      <div className="ccs-admin-charts">
        <div className="ccs-admin-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '0.98rem', color: '#0f172a' }}>Recently Added Products</h3>
            <button type="button" onClick={() => onNavigate('products')} className="ccs-admin-btn">
              View All
            </button>
          </div>
          {(stats?.recent_products || []).map((p) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 0',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              {p.resolved_image && (
                <img
                  src={p.resolved_image}
                  alt={p.name}
                  style={{ width: 34, height: 34, objectFit: 'contain', borderRadius: 8, background: '#f8fafc', padding: 2 }}
                />
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#0f172a' }}>{p.name}</div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{p.category_code}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="ccs-admin-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '0.98rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Activity size={16} /> Recent Admin Activities
          </h3>
          {(stats?.recent_activities || []).length === 0 ? (
            <p style={{ fontSize: '0.82rem', color: '#64748b' }}>No activity logged yet.</p>
          ) : (
            (stats?.recent_activities || []).slice(0, 7).map((a) => (
              <div key={a.id} style={{ padding: '7px 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.8rem' }}>
                <strong>{a.username}</strong> {a.action} <span style={{ color: '#15803d', fontWeight: 600 }}>{a.module}</span>
                {a.object_repr ? `: ${a.object_repr}` : ''}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
