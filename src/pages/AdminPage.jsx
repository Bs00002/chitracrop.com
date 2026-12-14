import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { api, getAdminToken, getApiBase, setApiBase } from '../utils/api';
import SEO from '../components/SEO';

const EMPTY_PRODUCT = {
  name: '',
  slug: '',
  category: '',
  subcategory: '',
  featured: false,
  is_active: true,
  image_url: '',
  technicalName: '',
  activeIngredient: '',
  composition: '',
  formulation: '',
  product_type: '',
  dose: '',
  applicationMethod: '',
  overview: '',
  description: '',
  packSizesText: '',
  targetCropsText: '',
  targetPestsText: '',
};

const EMPTY_CATEGORY = {
  code: '',
  slug: '',
  name: '',
  short_name: '',
  description: '',
  accent: '#1f6b35',
  order: 0,
  is_active: true,
};

const EMPTY_VIDEO = {
  media_type: 'gallery_reel',
  title_en: '',
  title_hi: '',
  tag_en: '',
  tag_hi: '',
  location_en: '',
  location_hi: '',
  product_tag: '',
  summary_en: '',
  summary_hi: '',
  video_url: '',
  poster_url: '',
  order: 0,
  is_active: true,
};

const EMPTY_PHOTO = {
  title_en: '',
  title_hi: '',
  category: 'Social Creative',
  image_url: '',
  order: 0,
  is_active: true,
};

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [apiUrlInput, setApiUrlInput] = useState(getApiBase());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('products');
  const [toast, setToast] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [settings, setSettings] = useState(null);
  const [enquiries, setEnquiries] = useState([]);

  // Filters & Modals
  const [prodQuery, setProdQuery] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('ALL');

  const [prodModal, setProdModal] = useState(null); // null or { mode: 'create'|'edit', id?, data, imageFile }
  const [catModal, setCatModal] = useState(null);
  const [vidModal, setVidModal] = useState(null);
  const [photoModal, setPhotoModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const notify = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [cats, prods, vids, pics, cfg, enqs] = await Promise.all([
        api.listCategories(),
        api.listProducts(),
        api.listVideos(),
        api.listPhotos(),
        api.getSettings(),
        api.listEnquiries(),
      ]);
      setCategories(cats || []);
      setProducts(prods || []);
      setVideos(vids || []);
      setPhotos(pics || []);
      setSettings(cfg || {});
      setEnquiries(enqs || []);
    } catch (err) {
      notify(err.message || 'Failed to load admin data', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api
      .me()
      .then((me) => {
        setUser(me);
        loadAllData();
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, [loadAllData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      setApiBase(apiUrlInput);
      const res = await api.login(username.trim(), password);
      setUser({ username: res.username, is_superuser: res.is_superuser, is_staff: true });
      setPassword('');
      await loadAllData();
    } catch (err) {
      setAuthError(err.message || 'Login failed. Check Django server & credentials.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setProducts([]);
    setCategories([]);
  };

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (prodCatFilter !== 'ALL' && String(p.category) !== String(prodCatFilter)) return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.technicalName?.toLowerCase().includes(q) ||
        p.category_code?.toLowerCase().includes(q)
      );
    });
  }, [products, prodQuery, prodCatFilter]);

  // --- Product CRUD ---
  const openCreateProduct = () => {
    setProdModal({
      mode: 'create',
      data: { ...EMPTY_PRODUCT, category: categories[0]?.db_id || '' },
      imageFile: null,
    });
  };

  const openEditProduct = (p) => {
    setProdModal({
      mode: 'edit',
      id: p.id,
      data: {
        name: p.name || '',
        slug: p.slug || '',
        category: p.category || '',
        subcategory: p.subcategory || '',
        featured: Boolean(p.featured),
        is_active: Boolean(p.is_active),
        image_url: p.image_url || '',
        technicalName: p.technicalName || '',
        activeIngredient: p.activeIngredient || '',
        composition: p.composition || '',
        formulation: p.formulation || '',
        product_type: p.product_type || '',
        dose: p.dose || '',
        applicationMethod: p.applicationMethod || '',
        overview: p.overview || '',
        description: p.description || '',
        packSizesText: (p.packSizes || []).join(', '),
        targetCropsText: (p.targetCrops || []).join(', '),
        targetPestsText: (p.targetPests || []).join(', '),
      },
      imageFile: null,
    });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = prodModal.data;
      const fd = new FormData();
      fd.append('name', d.name);
      if (d.slug) fd.append('slug', d.slug);
      fd.append('category', d.category);
      fd.append('subcategory', d.subcategory);
      fd.append('featured', d.featured ? 'true' : 'false');
      fd.append('is_active', d.is_active ? 'true' : 'false');
      fd.append('image_url', d.image_url);
      fd.append('technicalName', d.technicalName);
      fd.append('activeIngredient', d.activeIngredient);
      fd.append('composition', d.composition);
      fd.append('formulation', d.formulation);
      fd.append('product_type', d.product_type);
      fd.append('dose', d.dose);
      fd.append('applicationMethod', d.applicationMethod);
      fd.append('overview', d.overview);
      fd.append('description', d.description);
      const splitList = (txt) =>
        txt
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      fd.append('packSizes', JSON.stringify(splitList(d.packSizesText)));
      fd.append('targetCrops', JSON.stringify(splitList(d.targetCropsText)));
      fd.append('targetPests', JSON.stringify(splitList(d.targetPestsText)));
      if (prodModal.imageFile) {
        fd.append('image', prodModal.imageFile);
      }

      if (prodModal.mode === 'create') {
        await api.createProduct(fd);
        notify('Product created successfully');
      } else {
        await api.updateProduct(prodModal.id, fd);
        notify('Product updated successfully');
      }
      setProdModal(null);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (p) => {
    if (!window.confirm(`Delete product "${p.name}" permanently?`)) return;
    try {
      await api.deleteProduct(p.id);
      notify(`Deleted ${p.name}`);
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
    } catch (err) {
      notify(err.message || 'Delete failed', 'error');
    }
  };

  // --- Category CRUD ---
  const saveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...catModal.data, order: Number(catModal.data.order) || 0 };
      if (catModal.mode === 'create') {
        await api.createCategory(payload);
        notify('Category created');
      } else {
        await api.updateCategory(catModal.id, payload);
        notify('Category updated');
      }
      setCatModal(null);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Category save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (c) => {
    if (!window.confirm(`Delete category "${c.short_name}"? Products in this category must be moved first.`))
      return;
    try {
      await api.deleteCategory(c.db_id);
      notify(`Deleted category ${c.short_name}`);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Cannot delete category with active products', 'error');
    }
  };

  // --- Video CRUD ---
  const saveVideo = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = vidModal.data;
      const fd = new FormData();
      Object.entries(d).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, String(v));
      });
      if (vidModal.videoFile) fd.append('video_file', vidModal.videoFile);
      if (vidModal.posterFile) fd.append('poster_file', vidModal.posterFile);
      if (vidModal.mode === 'create') {
        await api.createVideo(fd);
        notify('Video uploaded');
      } else {
        await api.updateVideo(vidModal.id, fd);
        notify('Video updated');
      }
      setVidModal(null);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Video save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteVideo = async (v) => {
    if (!window.confirm(`Delete video "${v.title_en}"?`)) return;
    try {
      await api.deleteVideo(v.id);
      notify('Video deleted');
      setVideos((prev) => prev.filter((item) => item.id !== v.id));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  // --- Photo CRUD ---
  const savePhoto = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = photoModal.data;
      const fd = new FormData();
      Object.entries(d).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, String(v));
      });
      if (photoModal.imageFile) fd.append('image_file', photoModal.imageFile);
      if (photoModal.mode === 'create') {
        await api.createPhoto(fd);
        notify('Photo added');
      } else {
        await api.updatePhoto(photoModal.id, fd);
        notify('Photo updated');
      }
      setPhotoModal(null);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Photo save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deletePhoto = async (p) => {
    if (!window.confirm(`Delete photo "${p.title_en}"?`)) return;
    try {
      await api.deletePhoto(p.id);
      notify('Photo deleted');
      setPhotos((prev) => prev.filter((item) => item.id !== p.id));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  // --- Site Settings ---
  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings(settings);
      setSettings(updated);
      notify('Website settings saved');
    } catch (err) {
      notify(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center pt-28">
        <div className="text-sm font-semibold text-gray-600">Verifying admin session...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <SEO title="Admin Console" path="/admin" noindex />
        <div className="min-h-[85vh] flex items-center justify-center px-4 pt-28 pb-16 bg-gradient-to-b from-[#f4f7f2] to-white">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-200 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#164a24] text-white flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Chitra Admin Console</h1>
              <p className="text-xs text-gray-500">Django Token-Secured Management Portal</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Django API Server URL
              </label>
              <input
                type="url"
                value={apiUrlInput}
                onChange={(e) => setApiUrlInput(e.target.value)}
                placeholder="http://127.0.0.1:8000"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1f6b35]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Admin Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1f6b35]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1f6b35]"
                required
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-[#164a24] hover:bg-[#1f6b35] text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              {loggingIn ? 'Authenticating...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 text-xs text-gray-500 flex items-center justify-between">
            <span>Rate-limited &amp; IsAdminUser protected</span>
            <a
              href={`${apiUrlInput.replace(/\/+$/, '')}/admin/`}
              target="_blank"
              rel="noreferrer"
              className="text-[#164a24] font-semibold inline-flex items-center gap-1 hover:underline"
            >
              Django Admin <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
      </>
    );
  }

  const tabs = [
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'categories', label: `Categories (${categories.length})`, icon: FolderPlus },
    { id: 'videos', label: `Videos & Reels (${videos.length})`, icon: Video },
    { id: 'photos', label: `Gallery (${photos.length})`, icon: ImageIcon },
    { id: 'settings', label: 'Site Settings', icon: Settings },
    { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: Mail },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7f3] pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <SEO title="Admin Console" path="/admin" noindex />
      <div className="max-w-7xl mx-auto">
        {/* Top Bar */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-100 text-[#164a24] text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> Secure Admin
              </span>
              <span className="text-xs text-gray-500">Signed in as {user.username}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mt-1">
              Chitra Crop Science — CMS &amp; Catalogue Manager
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href={`${getApiBase()}/admin/`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5"
            >
              Django Built-in Admin <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={loadAllData}
              disabled={loadingData}
              className="px-3.5 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div
            className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-[#164a24] text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {toast.msg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition ${
                  active
                    ? 'bg-[#164a24] text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="relative min-w-[220px] flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={prodQuery}
                    onChange={(e) => setProdQuery(e.target.value)}
                    placeholder="Search products or technical name..."
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300"
                  />
                </div>
                <select
                  value={prodCatFilter}
                  onChange={(e) => setProdCatFilter(e.target.value)}
                  className="px-3 py-2 text-sm rounded-xl border border-gray-300 bg-white"
                >
                  <option value="ALL">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.db_id} value={c.db_id}>
                      {c.short_name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={openCreateProduct}
                className="px-4 py-2.5 rounded-xl bg-[#164a24] hover:bg-[#1f6b35] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                    <th className="py-3 px-2">Image</th>
                    <th className="py-3 px-2">Product</th>
                    <th className="py-3 px-2">Category</th>
                    <th className="py-3 px-2">Dose</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/70">
                      <td className="py-2.5 px-2">
                        {p.resolved_image ? (
                          <img
                            src={p.resolved_image}
                            alt={p.name}
                            className="w-11 h-11 object-contain rounded-lg bg-gray-100 p-1"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                            N/A
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-semibold text-gray-900">{p.name}</div>
                        <div className="text-xs text-gray-500 line-clamp-1">
                          {p.technicalName || p.slug}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-xs font-medium text-gray-700">
                        {p.category_code}
                      </td>
                      <td className="py-2.5 px-2 text-xs text-gray-600">{p.dose || '—'}</td>
                      <td className="py-2.5 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            p.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {p.is_active ? 'Active' : 'Hidden'}
                        </span>
                        {p.featured && (
                          <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                            Featured
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEditProduct(p)}
                          className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 mr-1"
                          title="Edit product"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteProduct(p)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-gray-900">Product Categories</h2>
              <button
                onClick={() => setCatModal({ mode: 'create', data: { ...EMPTY_CATEGORY } })}
                className="px-4 py-2 rounded-xl bg-[#164a24] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Category
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((c) => (
                <div
                  key={c.db_id}
                  className="rounded-xl border border-gray-200 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        {c.code}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100">
                        {c.product_count} products
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 mt-1">{c.short_name}</h3>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{c.description}</p>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-100">
                    <button
                      onClick={() =>
                        setCatModal({
                          mode: 'edit',
                          id: c.db_id,
                          data: {
                            code: c.code,
                            slug: c.slug,
                            name: c.name,
                            short_name: c.short_name,
                            description: c.description || '',
                            accent: c.accent || '#1f6b35',
                            order: c.order || 0,
                            is_active: Boolean(c.is_active),
                          },
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold hover:bg-gray-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCategory(c)}
                      className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIDEOS TAB */}
        {activeTab === 'videos' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-gray-900">Videos, Field Reports &amp; Reels</h2>
              <button
                onClick={() =>
                  setVidModal({
                    mode: 'create',
                    data: { ...EMPTY_VIDEO },
                    videoFile: null,
                    posterFile: null,
                  })
                }
                className="px-4 py-2 rounded-xl bg-[#164a24] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Upload Video / Reel
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {videos.map((v) => (
                <div key={v.id} className="rounded-xl border border-gray-200 overflow-hidden flex flex-col">
                  <div className="aspect-video bg-gray-900 relative">
                    {v.resolved_poster ? (
                      <img
                        src={v.resolved_poster}
                        alt={v.title_en}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        No Poster
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-semibold">
                      {v.media_type}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 line-clamp-2">{v.title_en}</h3>
                      {v.location_en && (
                        <p className="text-xs text-gray-500 mt-1">{v.location_en}</p>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-100">
                      <button
                        onClick={() =>
                          setVidModal({
                            mode: 'edit',
                            id: v.id,
                            data: {
                              media_type: v.media_type,
                              title_en: v.title_en || '',
                              title_hi: v.title_hi || '',
                              tag_en: v.tag_en || '',
                              tag_hi: v.tag_hi || '',
                              location_en: v.location_en || '',
                              location_hi: v.location_hi || '',
                              product_tag: v.product_tag || '',
                              summary_en: v.summary_en || '',
                              summary_hi: v.summary_hi || '',
                              video_url: v.video_url || '',
                              poster_url: v.poster_url || '',
                              order: v.order || 0,
                              is_active: Boolean(v.is_active),
                            },
                            videoFile: null,
                            posterFile: null,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteVideo(v)}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY PHOTOS TAB */}
        {activeTab === 'photos' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-gray-900">Gallery Photos &amp; Creatives</h2>
              <button
                onClick={() =>
                  setPhotoModal({ mode: 'create', data: { ...EMPTY_PHOTO }, imageFile: null })
                }
                className="px-4 py-2 rounded-xl bg-[#164a24] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Upload Photo
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((p) => (
                <div key={p.id} className="rounded-xl border border-gray-200 overflow-hidden flex flex-col">
                  <div className="aspect-square bg-gray-100">
                    {p.resolved_image && (
                      <img
                        src={p.resolved_image}
                        alt={p.title_en}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-[#164a24]">{p.category}</span>
                      <div className="font-semibold text-xs text-gray-900 mt-0.5 line-clamp-2">
                        {p.title_en}
                      </div>
                    </div>
                    <div className="flex justify-end gap-1.5 mt-3">
                      <button
                        onClick={() =>
                          setPhotoModal({
                            mode: 'edit',
                            id: p.id,
                            data: {
                              title_en: p.title_en || '',
                              title_hi: p.title_hi || '',
                              category: p.category || 'Social Creative',
                              image_url: p.image_url || '',
                              order: p.order || 0,
                              is_active: Boolean(p.is_active),
                            },
                            imageFile: null,
                          })
                        }
                        className="px-2.5 py-1 rounded border border-gray-200 text-xs"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deletePhoto(p)}
                        className="px-2.5 py-1 rounded border border-red-200 text-red-600 text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SITE SETTINGS TAB */}
        {activeTab === 'settings' && settings && (
          <form
            onSubmit={saveSettings}
            className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5"
          >
            <h2 className="text-lg font-bold text-gray-900">Global Website Settings</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                ['company_name', 'Company Name'],
                ['tagline', 'Tagline'],
                ['phone_formatted', 'Display Phone'],
                ['whatsapp_number', 'WhatsApp Number (digits only)'],
                ['email', 'Primary Email'],
                ['secondary_email', 'Secondary Email'],
                ['flipbook_url', 'Heyzine Flipbook URL'],
                ['google_review_url', 'Google Review URL'],
                ['instagram_url', 'Instagram URL'],
                ['facebook_url', 'Facebook URL'],
                ['linkedin_url', 'LinkedIn URL'],
                ['indiamart_url', 'IndiaMART URL'],
                ['gstin', 'GSTIN'],
                ['udyam_no', 'Udyam MSME No.'],
                ['iso_label', 'ISO Certification Label'],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
                  <input
                    type="text"
                    value={settings[field] || ''}
                    onChange={(e) => setSettings({ ...settings, [field]: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                  />
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                ['mission', 'Mission'],
                ['vision', 'Vision'],
                ['values', 'Core Values'],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
                  <textarea
                    rows={4}
                    value={settings[field] || ''}
                    onChange={(e) => setSettings({ ...settings, [field]: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                  />
                </div>
              ))}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#164a24] text-white text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Save Website Settings'}
            </button>
          </form>
        )}

        {/* ENQUIRIES TAB */}
        {activeTab === 'enquiries' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Customer &amp; Dealer Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="text-sm text-gray-500">No enquiries recorded in Django yet.</p>
            ) : (
              <div className="space-y-3">
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-xl border border-gray-200 p-4 flex flex-wrap items-start justify-between gap-4"
                  >
                    <div>
                      <div className="font-bold text-gray-900 flex flex-wrap items-center gap-2">
                        <span>{enq.name}</span>
                        <span className="text-[#164a24]">• {enq.phone}</span>
                        {enq.source && (
                          <span className="px-2 py-0.5 rounded-full bg-green-100 text-[#164a24] text-[11px] font-semibold uppercase">
                            {enq.source}
                          </span>
                        )}
                        {enq.language && (
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-semibold uppercase">
                            {enq.language}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {enq.enquiry_type} {enq.product_name ? `• ${enq.product_name}` : ''}{' '}
                        {enq.crop ? `• Crop: ${enq.crop}` : ''}{' '}
                        {enq.city ? `• ${enq.city}` : ''}{' '}
                        {enq.created_at ? `• ${new Date(enq.created_at).toLocaleDateString()}` : ''}
                      </div>
                      <p className="text-sm text-gray-700 mt-2">{enq.message}</p>
                      <div className="mt-2">
                        <input
                          type="text"
                          defaultValue={enq.internal_notes || ''}
                          placeholder="Add internal follow-up note (blur to save)..."
                          onBlur={async (e) => {
                            const val = e.target.value;
                            if (val !== (enq.internal_notes || '')) {
                              const updated = await api.updateEnquiry(enq.id, { internal_notes: val });
                              setEnquiries((prev) =>
                                prev.map((x) => (x.id === enq.id ? updated : x))
                              );
                              notify('Internal note saved');
                            }
                          }}
                          className="w-full sm:w-96 px-2.5 py-1 text-xs rounded-lg border border-gray-200 text-gray-700"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={enq.status}
                        onChange={async (e) => {
                          const updated = await api.updateEnquiryStatus(enq.id, e.target.value);
                          setEnquiries((prev) =>
                            prev.map((x) => (x.id === enq.id ? updated : x))
                          );
                          notify('Enquiry status updated');
                        }}
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-gray-300"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                      <button
                        onClick={async () => {
                          await api.deleteEnquiry(enq.id);
                          setEnquiries((prev) => prev.filter((x) => x.id !== enq.id));
                        }}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* PRODUCT MODAL */}
      {prodModal && (
        <ModalShell
          title={prodModal.mode === 'create' ? 'Add New Product' : `Edit: ${prodModal.data.name}`}
          onClose={() => setProdModal(null)}
        >
          <form onSubmit={saveProduct} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Product Name *">
                <input
                  required
                  value={prodModal.data.name}
                  onChange={(e) =>
                    setProdModal({ ...prodModal, data: { ...prodModal.data, name: e.target.value } })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Category *">
                <select
                  required
                  value={prodModal.data.category}
                  onChange={(e) =>
                    setProdModal({
                      ...prodModal,
                      data: { ...prodModal.data, category: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                >
                  {categories.map((c) => (
                    <option key={c.db_id} value={c.db_id}>
                      {c.short_name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Technical Name">
                <input
                  value={prodModal.data.technicalName}
                  onChange={(e) =>
                    setProdModal({
                      ...prodModal,
                      data: { ...prodModal.data, technicalName: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Dosage">
                <input
                  value={prodModal.data.dose}
                  onChange={(e) =>
                    setProdModal({ ...prodModal, data: { ...prodModal.data, dose: e.target.value } })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Formulation">
                <input
                  value={prodModal.data.formulation}
                  onChange={(e) =>
                    setProdModal({
                      ...prodModal,
                      data: { ...prodModal.data, formulation: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Application Method">
                <input
                  value={prodModal.data.applicationMethod}
                  onChange={(e) =>
                    setProdModal({
                      ...prodModal,
                      data: { ...prodModal.data, applicationMethod: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Upload Product Image (.webp/.png/.jpg)">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setProdModal({ ...prodModal, imageFile: e.target.files?.[0] || null })
                  }
                  className="w-full text-xs"
                />
              </Field>
              <Field label="Or Image Path / URL">
                <input
                  value={prodModal.data.image_url}
                  onChange={(e) =>
                    setProdModal({
                      ...prodModal,
                      data: { ...prodModal.data, image_url: e.target.value },
                    })
                  }
                  placeholder="/products/example.webp"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
            </div>
            <Field label="Pack Sizes (comma-separated)">
              <input
                value={prodModal.data.packSizesText}
                onChange={(e) =>
                  setProdModal({
                    ...prodModal,
                    data: { ...prodModal.data, packSizesText: e.target.value },
                  })
                }
                placeholder="100 ml, 250 ml, 500 ml, 1 Ltr"
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
              />
            </Field>
            <Field label="Target Crops (comma-separated)">
              <input
                value={prodModal.data.targetCropsText}
                onChange={(e) =>
                  setProdModal({
                    ...prodModal,
                    data: { ...prodModal.data, targetCropsText: e.target.value },
                  })
                }
                placeholder="Cotton, Groundnut, Pomegranate, Chilli"
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
              />
            </Field>
            <Field label="Description">
              <textarea
                rows={3}
                value={prodModal.data.description}
                onChange={(e) =>
                  setProdModal({
                    ...prodModal,
                    data: { ...prodModal.data, description: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
              />
            </Field>
            <div className="flex items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={prodModal.data.featured}
                  onChange={(e) =>
                    setProdModal({
                      ...prodModal,
                      data: { ...prodModal.data, featured: e.target.checked },
                    })
                  }
                />
                Featured on Home
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={prodModal.data.is_active}
                  onChange={(e) =>
                    setProdModal({
                      ...prodModal,
                      data: { ...prodModal.data, is_active: e.target.checked },
                    })
                  }
                />
                Active / Visible
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setProdModal(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#164a24] text-white text-sm font-semibold"
              >
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* CATEGORY MODAL */}
      {catModal && (
        <ModalShell
          title={catModal.mode === 'create' ? 'Add Category' : `Edit ${catModal.data.short_name}`}
          onClose={() => setCatModal(null)}
        >
          <form onSubmit={saveCategory} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Category Code *">
                <input
                  required
                  value={catModal.data.code}
                  onChange={(e) =>
                    setCatModal({ ...catModal, data: { ...catModal.data, code: e.target.value } })
                  }
                  placeholder="INSECTICIDE"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Short Name *">
                <input
                  required
                  value={catModal.data.short_name}
                  onChange={(e) =>
                    setCatModal({
                      ...catModal,
                      data: { ...catModal.data, short_name: e.target.value },
                    })
                  }
                  placeholder="Insecticides"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Full Name *">
                <input
                  required
                  value={catModal.data.name}
                  onChange={(e) =>
                    setCatModal({ ...catModal, data: { ...catModal.data, name: e.target.value } })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="URL Slug">
                <input
                  value={catModal.data.slug}
                  onChange={(e) =>
                    setCatModal({ ...catModal, data: { ...catModal.data, slug: e.target.value } })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                rows={3}
                value={catModal.data.description}
                onChange={(e) =>
                  setCatModal({
                    ...catModal,
                    data: { ...catModal.data, description: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
              />
            </Field>
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setCatModal(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#164a24] text-white text-sm font-semibold"
              >
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* VIDEO MODAL */}
      {vidModal && (
        <ModalShell
          title={vidModal.mode === 'create' ? 'Upload Video / Reel' : 'Edit Video'}
          onClose={() => setVidModal(null)}
        >
          <form onSubmit={saveVideo} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Placement Type">
                <select
                  value={vidModal.data.media_type}
                  onChange={(e) =>
                    setVidModal({
                      ...vidModal,
                      data: { ...vidModal.data, media_type: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                >
                  <option value="field_report">Farmer Field Inspection (Reviews)</option>
                  <option value="farmer_reel">Vertical Farmer Reel (Reviews)</option>
                  <option value="gallery_reel">Product / Brand Reel (Gallery)</option>
                </select>
              </Field>
              <Field label="Product Tag">
                <input
                  value={vidModal.data.product_tag}
                  onChange={(e) =>
                    setVidModal({
                      ...vidModal,
                      data: { ...vidModal.data, product_tag: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Title (English) *">
                <input
                  required
                  value={vidModal.data.title_en}
                  onChange={(e) =>
                    setVidModal({
                      ...vidModal,
                      data: { ...vidModal.data, title_en: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Title (Hindi)">
                <input
                  value={vidModal.data.title_hi}
                  onChange={(e) =>
                    setVidModal({
                      ...vidModal,
                      data: { ...vidModal.data, title_hi: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Upload Video (.mp4/.webm)">
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) =>
                    setVidModal({ ...vidModal, videoFile: e.target.files?.[0] || null })
                  }
                  className="w-full text-xs"
                />
              </Field>
              <Field label="Upload Poster Thumbnail">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setVidModal({ ...vidModal, posterFile: e.target.files?.[0] || null })
                  }
                  className="w-full text-xs"
                />
              </Field>
              <Field label="Or Video URL">
                <input
                  value={vidModal.data.video_url}
                  onChange={(e) =>
                    setVidModal({
                      ...vidModal,
                      data: { ...vidModal.data, video_url: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
              <Field label="Location (English)">
                <input
                  value={vidModal.data.location_en}
                  onChange={(e) =>
                    setVidModal({
                      ...vidModal,
                      data: { ...vidModal.data, location_en: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setVidModal(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#164a24] text-white text-sm font-semibold"
              >
                {saving ? 'Uploading...' : 'Save Video'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* PHOTO MODAL */}
      {photoModal && (
        <ModalShell
          title={photoModal.mode === 'create' ? 'Upload Gallery Photo' : 'Edit Photo'}
          onClose={() => setPhotoModal(null)}
        >
          <form onSubmit={savePhoto} className="space-y-3">
            <Field label="Title (English) *">
              <input
                required
                value={photoModal.data.title_en}
                onChange={(e) =>
                  setPhotoModal({
                    ...photoModal,
                    data: { ...photoModal.data, title_en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
              />
            </Field>
            <Field label="Title (Hindi)">
              <input
                value={photoModal.data.title_hi}
                onChange={(e) =>
                  setPhotoModal({
                    ...photoModal,
                    data: { ...photoModal.data, title_hi: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
              />
            </Field>
            <Field label="Category">
              <input
                value={photoModal.data.category}
                onChange={(e) =>
                  setPhotoModal({
                    ...photoModal,
                    data: { ...photoModal.data, category: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
              />
            </Field>
            <Field label="Upload Image (.webp/.jpg/.png)">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setPhotoModal({ ...photoModal, imageFile: e.target.files?.[0] || null })
                }
                className="w-full text-xs"
              />
            </Field>
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setPhotoModal(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#164a24] text-white text-sm font-semibold"
              >
                {saving ? 'Saving...' : 'Save Photo'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}

function ModalShell({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}
