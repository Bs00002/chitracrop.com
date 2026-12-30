import { useState } from 'react';
import { Pencil, Plus, Search, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { api } from '../../utils/api';

export function FaqManagerPanel({ faqs, products, onRefresh, notify }) {
  const [query, setQuery] = useState('');
  const [newFaq, setNewFaq] = useState({ product_id: products[0]?.id || '', question: '', answer: '' });
  const [editing, setEditing] = useState(null);

  const filtered = faqs.filter((f) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      f.product_name.toLowerCase().includes(q) ||
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q)
    );
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.mutateFaq({ action: 'add', ...newFaq });
      setNewFaq({ ...newFaq, question: '', answer: '' });
      notify('FAQ added successfully');
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.mutateFaq({
        action: 'update',
        product_id: editing.product_id,
        faq_index: editing.faq_index,
        question: editing.question,
        answer: editing.answer,
      });
      setEditing(null);
      notify('FAQ updated');
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (f) => {
    if (!window.confirm(`Delete FAQ for ${f.product_name}?`)) return;
    try {
      await api.mutateFaq({ action: 'delete', product_id: f.product_id, faq_index: f.faq_index });
      notify('FAQ deleted');
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <form onSubmit={handleAdd} className="ccs-admin-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Add Product FAQ</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <select
            required
            value={newFaq.product_id}
            onChange={(e) => setNewFaq({ ...newFaq, product_id: e.target.value })}
            className="ccs-admin-select"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <input
            required
            placeholder="Question *"
            value={newFaq.question}
            onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
            className="ccs-admin-input"
          />
          <input
            required
            placeholder="Answer *"
            value={newFaq.answer}
            onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
            className="ccs-admin-input"
          />
        </div>
        <button type="submit" className="ccs-admin-btn ccs-admin-btn-primary" style={{ marginTop: 10 }}>
          <Plus size={15} /> Add FAQ
        </button>
      </form>

      <div className="ccs-admin-panel">
        <div className="ccs-admin-toolbar">
          <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#7a8a7e' }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search across all FAQs..."
              className="ccs-admin-input"
              style={{ paddingLeft: 32 }}
            />
          </div>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Showing {Math.min(filtered.length, 60)} of {filtered.length} FAQs
          </span>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          {filtered.slice(0, 60).map((f) => (
            <div key={`${f.product_id}-${f.faq_index}`} className="ccs-admin-subcard">
              {editing && editing.product_id === f.product_id && editing.faq_index === f.faq_index ? (
                <form onSubmit={handleUpdate} style={{ display: 'grid', gap: 8 }}>
                  <input
                    required
                    value={editing.question}
                    onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                    className="ccs-admin-input"
                  />
                  <textarea
                    rows={2}
                    required
                    value={editing.answer}
                    onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
                    className="ccs-admin-textarea"
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" className="ccs-admin-btn ccs-admin-btn-primary">Save</button>
                    <button type="button" onClick={() => setEditing(null)} className="ccs-admin-btn">Cancel</button>
                  </div>
                </form>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                  <div>
                    <span className="ccs-admin-badge" style={{ marginBottom: 4 }}>{f.product_name}</span>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{f.question}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 3 }}>{f.answer}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button type="button" onClick={() => setEditing(f)} className="ccs-admin-btn" style={{ padding: '6px 9px' }}>
                      <Pencil size={13} />
                    </button>
                    <button type="button" onClick={() => handleDelete(f)} className="ccs-admin-btn ccs-admin-btn-danger" style={{ padding: '6px 9px' }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WebsiteContentPanel({ contents, onRefresh, notify }) {
  const [selectedKey, setSelectedKey] = useState(contents[0]?.section_key || 'home_banners');
  const active = contents.find((c) => c.section_key === selectedKey) || contents[0];
  const [form, setForm] = useState(null);

  const current = form && form.section_key === active?.section_key ? form : active;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!current) return;
    try {
      let parsedData = current.data;
      if (typeof current.dataText === 'string') {
        parsedData = JSON.parse(current.dataText);
      }
      await api.updateContent(current.id, {
        title: current.title,
        subtitle: current.subtitle,
        data: parsedData,
        is_active: current.is_active,
      });
      setForm(null);
      notify(`Saved "${current.title}"`);
      onRefresh();
    } catch (err) {
      notify(err.message || 'Invalid JSON or save error', 'error');
    }
  };

  if (!active) return <div className="ccs-admin-panel">No website content sections found.</div>;

  return (
    <div className="ccs-admin-panel">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {contents.map((sec) => (
          <button
            key={sec.section_key}
            type="button"
            onClick={() => {
              setSelectedKey(sec.section_key);
              setForm({ ...sec, dataText: JSON.stringify(sec.data || {}, null, 2) });
            }}
            className={`ccs-admin-tab ${active.section_key === sec.section_key ? 'is-active' : ''}`}
          >
            {sec.title}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} style={{ display: 'grid', gap: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>Section Title</label>
          <input
            value={current?.title || ''}
            onChange={(e) => setForm({ ...current, title: e.target.value })}
            className="ccs-admin-input"
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>Subtitle / Summary</label>
          <textarea
            rows={2}
            value={current?.subtitle || ''}
            onChange={(e) => setForm({ ...current, subtitle: e.target.value })}
            className="ccs-admin-textarea"
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
            Structured Section Data (JSON)
          </label>
          <textarea
            rows={10}
            value={current?.dataText ?? JSON.stringify(current?.data || {}, null, 2)}
            onChange={(e) => setForm({ ...current, dataText: e.target.value })}
            className="ccs-admin-textarea"
            style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
          />
        </div>
        <button type="submit" className="ccs-admin-btn ccs-admin-btn-primary" style={{ justifySelf: 'start' }}>
          Save Section Changes
        </button>
      </form>
    </div>
  );
}

export function AdminUsersAndSecurityPanel({ currentUser, users, logs, onRefresh, notify }) {
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'catalog_editor' });
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.createUser(newUser);
      setNewUser({ username: '', email: '', password: '', role: 'catalog_editor' });
      notify('Admin user created');
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleChangePwd = async (e) => {
    e.preventDefault();
    if (pwd.next !== pwd.confirm) {
      notify('Passwords do not match', 'error');
      return;
    }
    try {
      await api.changePassword(pwd.current, pwd.next);
      setPwd({ current: '', next: '', confirm: '' });
      notify('Password updated securely');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Change Own Password */}
      <form onSubmit={handleChangePwd} className="ccs-admin-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Change Your Admin Password</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          <input
            type="password"
            required
            placeholder="Current password"
            value={pwd.current}
            onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
            className="ccs-admin-input"
          />
          <input
            type="password"
            required
            minLength={10}
            placeholder="New password (min 10 chars)"
            value={pwd.next}
            onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
            className="ccs-admin-input"
          />
          <input
            type="password"
            required
            placeholder="Confirm new password"
            value={pwd.confirm}
            onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
            className="ccs-admin-input"
          />
        </div>
        <button type="submit" className="ccs-admin-btn ccs-admin-btn-primary" style={{ marginTop: 10 }}>
          Update Password
        </button>
      </form>

      {/* Multi-Admin Accounts & Roles (Super Admin only) */}
      {currentUser?.role === 'super_admin' && (
        <div className="ccs-admin-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserPlus size={17} /> Admin Accounts &amp; Role-Based Permissions
          </h3>
          <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 16 }}>
            <input
              required
              placeholder="Username *"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              className="ccs-admin-input"
            />
            <input
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="ccs-admin-input"
            />
            <input
              type="password"
              required
              minLength={10}
              placeholder="Temp password (10+ chars)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="ccs-admin-input"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="ccs-admin-select"
            >
              <option value="super_admin">Super Admin (Full Access)</option>
              <option value="catalog_editor">Catalog &amp; Content Editor</option>
              <option value="enquiry_manager">Enquiry Manager</option>
            </select>
            <button type="submit" className="ccs-admin-btn ccs-admin-btn-primary">
              <Plus size={15} /> Create Admin
            </button>
          </form>

          <div style={{ display: 'grid', gap: 8 }}>
            {users.map((u) => (
              <div key={u.id} className="ccs-admin-subcard" style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <strong>{u.username}</strong> {u.email ? `(${u.email})` : ''}
                  <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                    Role: <strong>{u.role}</strong> • Active: {u.is_active ? 'Yes' : 'No'}
                  </div>
                </div>
                {u.username !== currentUser.username && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete admin "${u.username}"?`)) return;
                      await api.deleteUser(u.id);
                      notify(`Removed ${u.username}`);
                      onRefresh();
                    }}
                    className="ccs-admin-btn ccs-admin-btn-danger"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activity Logs */}
      {currentUser?.role === 'super_admin' && (
        <div className="ccs-admin-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={17} /> Admin Activity Logs
          </h3>
          <div className="ccs-admin-table-wrap">
            <table className="ccs-admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Module</th>
                  <th>Item</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice(0, 40).map((l) => (
                  <tr key={l.id}>
                    <td><strong>{l.username}</strong></td>
                    <td><span className="ccs-admin-badge">{l.action}</span></td>
                    <td>{l.module}</td>
                    <td>{l.object_repr || '—'}</td>
                    <td style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}


export function SeoManagerPanel({ seoSection, products, articles, onEditProduct, onRefresh, notify }) {
  const d = seoSection?.data || {};
  const [form, setForm] = useState({
    defaultTitle: d.defaultTitle || 'Chitra Crop Science | Bio-Fertilizers, Biological Crop Defense and Plant Nutrition',
    defaultDescription: d.defaultDescription || '',
    keywords: d.keywords || '',
    allowIndexing: d.allowIndexing !== false,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!seoSection) return;
    try {
      await api.updateContent(seoSection.id, {
        title: seoSection.title,
        subtitle: seoSection.subtitle,
        data: form,
        is_active: true,
      });
      notify('Global SEO settings saved');
      onRefresh();
    } catch (err) {
      notify(err.message || 'Could not save SEO settings', 'error');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <form onSubmit={handleSave} className="ccs-admin-panel">
        <h3 style={{ margin: '0 0 14px', fontSize: '1rem' }}>Global SEO &amp; Indexing Settings</h3>
        <div style={{ display: 'grid', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>Default Meta Title</label>
            <input
              value={form.defaultTitle}
              onChange={(e) => setForm({ ...form, defaultTitle: e.target.value })}
              className="ccs-admin-input"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>Default Meta Description</label>
            <textarea
              rows={2}
              value={form.defaultDescription}
              onChange={(e) => setForm({ ...form, defaultDescription: e.target.value })}
              className="ccs-admin-textarea"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>Target Keywords</label>
            <input
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              className="ccs-admin-input"
            />
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={form.allowIndexing}
              onChange={(e) => setForm({ ...form, allowIndexing: e.target.checked })}
            />
            Allow Search Engine Indexing on Production Domain (chitracropscience.in)
          </label>
        </div>
        <button type="submit" className="ccs-admin-btn ccs-admin-btn-primary" style={{ marginTop: 14 }}>
          Save SEO Defaults
        </button>
      </form>

      <div className="ccs-admin-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
          Product &amp; Article SEO Audit ({products.length} Products • {articles.length} Articles)
        </h3>
        <div className="ccs-admin-table-wrap">
          <table className="ccs-admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>URL Slug</th>
                <th>Custom SEO Title</th>
                <th style={{ textAlign: 'right' }}>Edit SEO</th>
              </tr>
            </thead>
            <tbody>
              {products.slice(0, 15).map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ fontSize: '0.78rem', color: '#64748b' }}>/product/{p.slug}</td>
                  <td style={{ fontSize: '0.78rem', color: p.seo_title ? '#15803d' : '#64748b' }}>
                    {p.seo_title || 'Auto-generated from product name'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" onClick={() => onEditProduct(p)} className="ccs-admin-btn" style={{ padding: '5px 10px' }}>
                      Edit SEO
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
