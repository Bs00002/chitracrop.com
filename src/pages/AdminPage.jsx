import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  FolderPlus,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sprout,
  Trash2,
  User,
  Video,
  X,
} from 'lucide-react';
import { api, getAdminToken, getApiBase, setApiBase } from '../utils/api';
import { useSiteData } from '../context/SiteDataContext';
import SEO from '../components/SEO';
import AdminOverview from '../components/admin/AdminOverview';
import ProductFormModal from '../components/admin/ProductFormModal';
import ProductImportExportModal from '../components/admin/ProductImportExportModal';
import {
  AdminUsersAndSecurityPanel,
  FaqManagerPanel,
  SeoManagerPanel,
  WebsiteContentPanel,
} from '../components/admin/AdminSecondaryModules';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  slug: '',
  brand: 'Chitra Crop Science',
  category: '',
  subcategory: '',
  status: 'active',
  featured: false,
  is_active: true,
  image_url: '',
  technicalName: '',
  activeIngredient: '',
  composition: '',
  formulation: '',
  concentration: '',
  technical_grade: '',
  physical_appearance: '',
  mode_of_action: '',
  product_type: '',
  dose: '',
  applicationMethod: '',
  application_frequency: '',
  compatibility: '',
  precautions: '',
  storage_instructions: '',
  shelf_life: '',
  packaging_type: '',
  unit_of_measurement: '',
  stock_quantity: '',
  batch_number: '',
  manufacturing_date: '',
  expiry_date: '',
  overview: '',
  description: '',
  usage_instructions: '',
  seo_title: '',
  seo_description: '',
  focus_keyword: '',
  secondary_keywords: '',
  image_alt: '',
  canonical_url: '',
  og_title: '',
  og_description: '',
  packSizesText: '',
  targetCropsText: '',
  targetPestsText: '',
  keyFeaturesText: '',
  keyBenefitsText: '',
  customSpecs: [],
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

const EMPTY_ARTICLE = {
  title: '',
  slug: '',
  category: 'Crop Guide',
  crop: '',
  product_name: '',
  author: 'Chitra Crop Science Agronomy Desk',
  excerpt: '',
  content: '',
  meta_title: '',
  meta_description: '',
  is_published: true,
};

const EMPTY_CROP = {
  crop_id: '',
  name: '',
  season: '',
  focus: '',
  challengesText: '',
  recommendedText: '',
  irrigation: '',
  nutrition: '',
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
  description: '',
  category: 'Social Creative',
  image_url: '',
  order: 0,
  is_active: true,
};

const PAGE_SIZE = 20;

export default function AdminPage() {
  const { refreshSiteData } = useSiteData();
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [apiUrlInput, setApiUrlInput] = useState(getApiBase());
  const [showServerField, setShowServerField] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' });
  const [pwdError, setPwdError] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [articles, setArticles] = useState([]);
  const [crops, setCrops] = useState([]);
  const [contents, setContents] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [settings, setSettings] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);

  const [prodQuery, setProdQuery] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('ALL');
  const [prodBrandFilter, setProdBrandFilter] = useState('ALL');
  const [prodStatusFilter, setProdStatusFilter] = useState('ALL');
  const [prodSort, setProdSort] = useState('featured');
  const [selectedProdIds, setSelectedProdIds] = useState([]);
  const [importExportOpen, setImportExportOpen] = useState(false);
  const [bulkCatTarget, setBulkCatTarget] = useState('');
  const [prodPage, setProdPage] = useState(1);
  const [enqFilter, setEnqFilter] = useState('ALL');
  const [enqQuery, setEnqQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const [prodModal, setProdModal] = useState(null);
  const [catModal, setCatModal] = useState(null);
  const [vidModal, setVidModal] = useState(null);
  const [photoModal, setPhotoModal] = useState(null);
  const [artModal, setArtModal] = useState(null);
  const [cropModal, setCropModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const notify = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [
        st,
        cats,
        prods,
        vids,
        pics,
        arts,
        crps,
        cnts,
        fq,
        cfg,
        enqs,
        usrs,
        logs,
      ] = await Promise.all([
        api.getStats().catch(() => null),
        api.listCategories().catch(() => []),
        api.listProducts().catch(() => []),
        api.listVideos().catch(() => []),
        api.listPhotos().catch(() => []),
        api.listArticles().catch(() => []),
        api.listCrops().catch(() => []),
        api.listContent().catch(() => []),
        api.listFaqs().catch(() => ({ results: [] })),
        api.getSettings().catch(() => ({})),
        api.listEnquiries().catch(() => []),
        api.listUsers().catch(() => []),
        api.listActivityLogs().catch(() => []),
      ]);
      setStats(st);
      setCategories(cats || []);
      setProducts(prods || []);
      setVideos(vids || []);
      setPhotos(pics || []);
      setArticles(arts || []);
      setCrops(crps || []);
      setContents(cnts || []);
      setFaqs(fq?.results || []);
      setSettings(cfg || {});
      setEnquiries(enqs || []);
      setAdminUsers(usrs || []);
      setActivityLogs(Array.isArray(logs) ? logs : logs?.results || []);
      refreshSiteData();
    } catch (err) {
      notify(err.message || 'Failed to load admin data', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [notify, refreshSiteData]);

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
        if (!me.must_change_password) loadAllData();
      })
      .catch(() => setUser(null))
      .finally(() => setCheckingAuth(false));
  }, [loadAllData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      setApiBase(apiUrlInput);
      const res = await api.login(username.trim(), password);
      setUser({
        username: res.username,
        is_superuser: res.is_superuser,
        role: res.role || 'super_admin',
        is_staff: true,
        must_change_password: Boolean(res.must_change_password),
      });
      setPassword('');
      if (!res.must_change_password) {
        await loadAllData();
      }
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

  const productBrands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand || 'Chitra Crop Science').filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (prodCatFilter !== 'ALL' && String(p.category) !== String(prodCatFilter)) return false;
      if (prodBrandFilter !== 'ALL' && (p.brand || 'Chitra Crop Science') !== prodBrandFilter) return false;
      const st = p.status || (p.is_active ? 'active' : 'inactive');
      if (prodStatusFilter !== 'ALL' && st !== prodStatusFilter) return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.technicalName?.toLowerCase().includes(q) ||
        p.category_code?.toLowerCase().includes(q)
      );
    });
    if (prodSort === 'updated') {
      return [...list].sort((a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0));
    }
    if (prodSort === 'name') {
      return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return list;
  }, [products, prodQuery, prodCatFilter, prodBrandFilter, prodStatusFilter, prodSort]);

  const totalProdPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const pagedProducts = filteredProducts.slice((prodPage - 1) * PAGE_SIZE, prodPage * PAGE_SIZE);

  const filteredEnquiries = useMemo(() => {
    const q = enqQuery.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (enqFilter !== 'ALL' && e.status !== enqFilter) return false;
      if (!q) return true;
      return (
        e.name?.toLowerCase().includes(q) ||
        e.phone?.toLowerCase().includes(q) ||
        e.product_name?.toLowerCase().includes(q) ||
        e.city?.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enqFilter, enqQuery]);

  const openCreateProduct = () => {
    setProdModal({
      mode: 'create',
      data: {
        ...EMPTY_PRODUCT,
        category: categories[0]?.db_id || '',
        sku: `CCS-${String(products.length + 1).padStart(4, '0')}`,
      },
      imageFile: null,
      extraFiles: [],
      extraImages: [],
    });
  };

  const openEditProduct = (p) => {
    setProdModal({
      mode: 'edit',
      id: p.id,
      data: {
        name: p.name || '',
        sku: p.sku || `CCS-${String(p.id).padStart(4, '0')}`,
        slug: p.slug || '',
        brand: p.brand || 'Chitra Crop Science',
        category: p.category || '',
        subcategory: p.subcategory || '',
        status: p.status || (p.is_active ? 'active' : 'inactive'),
        featured: Boolean(p.featured),
        is_active: Boolean(p.is_active),
        image_url: p.image_url || '',
        technicalName: p.technicalName || '',
        activeIngredient: p.activeIngredient || '',
        composition: p.composition || '',
        formulation: p.formulation || '',
        concentration: p.concentration || '',
        technical_grade: p.technical_grade || '',
        physical_appearance: p.physical_appearance || '',
        mode_of_action: p.mode_of_action || '',
        product_type: p.product_type || '',
        dose: p.dose || '',
        applicationMethod: p.applicationMethod || '',
        application_frequency: p.application_frequency || '',
        compatibility: p.compatibility || '',
        precautions: p.precautions || '',
        storage_instructions: p.storage_instructions || '',
        shelf_life: p.shelf_life || '',
        packaging_type: p.packaging_type || '',
        unit_of_measurement: p.unit_of_measurement || '',
        stock_quantity: p.stock_quantity ?? '',
        batch_number: p.batch_number || '',
        manufacturing_date: p.manufacturing_date || '',
        expiry_date: p.expiry_date || '',
        overview: p.overview || '',
        description: p.description || '',
        usage_instructions: p.usage_instructions || '',
        seo_title: p.seo_title || '',
        seo_description: p.seo_description || '',
        focus_keyword: p.focus_keyword || '',
        secondary_keywords: p.secondary_keywords || '',
        image_alt: p.image_alt || '',
        canonical_url: p.canonical_url || '',
        og_title: p.og_title || '',
        og_description: p.og_description || '',
        packSizesText: (p.packSizes || []).join(', '),
        targetCropsText: (p.targetCrops || []).join(', '),
        targetPestsText: (p.targetPests || []).join(', '),
        keyFeaturesText: (p.keyFeatures || []).join('\n'),
        keyBenefitsText: (p.keyBenefits || []).join('\n'),
        customSpecs: Array.isArray(p.customSpecs) ? p.customSpecs : [],
      },
      imageFile: null,
      extraFiles: [],
      extraImages: p.extra_images || [],
    });
  };

  const saveProduct = async (overrideStatus = null) => {
    setSaving(true);
    try {
      const d = prodModal.data;
      const finalStatus = overrideStatus || d.status || 'active';
      const fd = new FormData();
      fd.append('name', d.name);
      fd.append('sku', d.sku);
      if (d.slug) fd.append('slug', d.slug);
      fd.append('brand', d.brand || 'Chitra Crop Science');
      fd.append('category', d.category);
      fd.append('subcategory', d.subcategory);
      fd.append('status', finalStatus);
      fd.append('featured', d.featured ? 'true' : 'false');
      fd.append('is_active', finalStatus === 'active' ? 'true' : 'false');
      fd.append('image_url', d.image_url);
      fd.append('technicalName', d.technicalName);
      fd.append('activeIngredient', d.activeIngredient);
      fd.append('composition', d.composition);
      fd.append('formulation', d.formulation);
      fd.append('concentration', d.concentration || '');
      fd.append('technical_grade', d.technical_grade || '');
      fd.append('physical_appearance', d.physical_appearance || '');
      fd.append('mode_of_action', d.mode_of_action || '');
      fd.append('product_type', d.product_type);
      fd.append('dose', d.dose);
      fd.append('applicationMethod', d.applicationMethod);
      fd.append('application_frequency', d.application_frequency || '');
      fd.append('compatibility', d.compatibility || '');
      fd.append('precautions', d.precautions || '');
      fd.append('storage_instructions', d.storage_instructions || '');
      fd.append('shelf_life', d.shelf_life || '');
      fd.append('packaging_type', d.packaging_type || '');
      fd.append('unit_of_measurement', d.unit_of_measurement || '');
      if (d.stock_quantity !== '' && d.stock_quantity !== null && d.stock_quantity !== undefined) {
        fd.append('stock_quantity', String(d.stock_quantity));
      }
      fd.append('batch_number', d.batch_number || '');
      fd.append('manufacturing_date', d.manufacturing_date || '');
      fd.append('expiry_date', d.expiry_date || '');
      fd.append('overview', d.overview);
      fd.append('description', d.description);
      fd.append('usage_instructions', d.usage_instructions || '');
      fd.append('seo_title', d.seo_title);
      fd.append('seo_description', d.seo_description);
      fd.append('focus_keyword', d.focus_keyword || '');
      fd.append('secondary_keywords', d.secondary_keywords || '');
      fd.append('image_alt', d.image_alt || '');
      fd.append('canonical_url', d.canonical_url || '');
      fd.append('og_title', d.og_title || '');
      fd.append('og_description', d.og_description || '');
      const splitComma = (txt) => (txt || '').split(',').map((s) => s.trim()).filter(Boolean);
      const splitLines = (txt) => (txt || '').split('\n').map((s) => s.trim()).filter(Boolean);
      fd.append('packSizes', JSON.stringify(splitComma(d.packSizesText)));
      fd.append('targetCrops', JSON.stringify(splitComma(d.targetCropsText)));
      fd.append('targetPests', JSON.stringify(splitComma(d.targetPestsText)));
      fd.append('keyFeatures', JSON.stringify(splitLines(d.keyFeaturesText)));
      fd.append('keyBenefits', JSON.stringify(splitLines(d.keyBenefitsText)));
      fd.append(
        'customSpecs',
        JSON.stringify((d.customSpecs || []).filter((s) => s.name?.trim() || s.value?.trim()))
      );
      if (prodModal.imageFile) fd.append('image', prodModal.imageFile);

      let savedProd;
      if (prodModal.mode === 'create') {
        savedProd = await api.createProduct(fd);
        notify(finalStatus === 'draft' ? 'Product saved as draft' : 'Product created successfully');
      } else {
        savedProd = await api.updateProduct(prodModal.id, fd);
        notify('Product updated successfully');
      }

      if (prodModal.extraFiles?.length > 0 && savedProd?.id) {
        const gfd = new FormData();
        Array.from(prodModal.extraFiles).forEach((f) => gfd.append('images', f));
        await api.uploadProductImages(savedProd.id, gfd);
      }

      setProdModal(null);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicateProduct = async (p) => {
    try {
      await api.duplicateProduct(p.id);
      notify(`Duplicated "${p.name}" as a Draft`);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Could not duplicate product', 'error');
    }
  };

  const handleBulkProductAction = async (action, extra = {}) => {
    if (selectedProdIds.length === 0) return;
    try {
      const res = await api.bulkProductAction({ ids: selectedProdIds, action, ...extra });
      notify(`Updated ${res.updated} product(s)`);
      setSelectedProdIds([]);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Bulk action failed', 'error');
    }
  };

  const deleteProduct = async (p) => {
    if (!window.confirm(`Delete product "${p.name}" permanently?`)) return;
    try {
      await api.deleteProduct(p.id);
      notify(`Deleted ${p.name}`);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Delete failed', 'error');
    }
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(catModal.data).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, String(v));
      });
      if (catModal.imageFile) fd.append('image', catModal.imageFile);

      if (catModal.mode === 'create') {
        await api.createCategory(fd);
        notify('Category created');
      } else {
        await api.updateCategory(catModal.id, fd);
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
    if (!window.confirm(`Delete category "${c.short_name}"? Products must be moved first.`)) return;
    try {
      await api.deleteCategory(c.db_id);
      notify(`Deleted category ${c.short_name}`);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Cannot delete category with active products', 'error');
    }
  };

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
      await loadAllData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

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

  const handleBulkPhotoUpload = async (e) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('images', f));
    fd.append('category', 'Social Creative');
    try {
      await api.bulkUploadPhotos(fd);
      notify(`Uploaded ${files.length} gallery image(s)`);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Bulk upload failed', 'error');
    }
  };

  const deletePhoto = async (p) => {
    if (!window.confirm(`Delete photo "${p.title_en}"?`)) return;
    try {
      await api.deletePhoto(p.id);
      notify('Photo deleted');
      await loadAllData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const saveArticle = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(artModal.data).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, String(v));
      });
      if (artModal.coverFile) fd.append('cover_image', artModal.coverFile);
      if (artModal.mode === 'create') {
        await api.createArticle(fd);
        notify('Article published');
      } else {
        await api.updateArticle(artModal.id, fd);
        notify('Article updated');
      }
      setArtModal(null);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Could not save article', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveCrop = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = cropModal.data;
      const splitComma = (txt) => txt.split(',').map((s) => s.trim()).filter(Boolean);
      const payload = {
        crop_id: d.crop_id,
        name: d.name,
        season: d.season,
        focus: d.focus,
        challenges: splitComma(d.challengesText),
        recommended_slugs: splitComma(d.recommendedText),
        irrigation: d.irrigation,
        nutrition: d.nutrition,
        order: Number(d.order) || 0,
        is_active: Boolean(d.is_active),
      };
      if (cropModal.mode === 'create') {
        await api.createCrop(payload);
        notify('Crop profile created');
      } else {
        await api.updateCrop(cropModal.id, payload);
        notify('Crop profile updated');
      }
      setCropModal(null);
      await loadAllData();
    } catch (err) {
      notify(err.message || 'Could not save crop profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings(settings);
      setSettings(updated);
      notify('Website settings saved');
      refreshSiteData();
    } catch (err) {
      notify(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="ccs-admin-login-wrap">
        <SEO title="Admin Console" path="/admin" noindex />
        <div style={{ position: 'relative', zIndex: 2, fontWeight: 700, color: 'var(--deep)' }}>
          Verifying admin session...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ccs-admin-login-wrap">
        <SEO title="Admin Console" path="/admin" noindex />
        <div className="ccs-admin-brand-top">
          <img src="/images/logo.png" alt="Chitra Crop Science" />
          <span>Chitra Crop Science</span>
        </div>

        <div className="ccs-admin-split-card">
          <div className="ccs-admin-illus" aria-hidden="true">
            <svg viewBox="0 0 280 230" width="245" fill="none">
              <circle cx="145" cy="112" r="78" fill="#e8f3df" />
              <circle cx="72" cy="145" r="42" fill="#fbf5d9" />
              <path d="M52 75 C78 30, 145 26, 175 56" stroke="#1f6b35" strokeWidth="2" strokeDasharray="5 5" />
              <rect x="48" y="68" width="166" height="108" rx="14" fill="#ffffff" stroke="#1f3b28" strokeWidth="3" />
              <path d="M48 152 H214 V162 C214 169 208 176 200 176 H62 C54 176 48 169 48 162 Z" fill="#27ae60" stroke="#1f3b28" strokeWidth="2.5" />
              <rect x="116" y="176" width="30" height="18" fill="#dce5d4" stroke="#1f3b28" strokeWidth="2.5" />
              <rect x="96" y="194" width="70" height="8" rx="4" fill="#1f3b28" />
              <circle cx="131" cy="110" r="24" fill="#e6f4ea" stroke="#1f3b28" strokeWidth="2.2" />
              <circle cx="131" cy="103" r="8" fill="#7cbf2f" stroke="#1f3b28" strokeWidth="2" />
              <path d="M117 125 C121 116, 141 116, 145 125" stroke="#1f3b28" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M196 42 L226 54 V78 C226 96 212 108 196 114 C180 108 166 96 166 78 V54 Z" fill="#1f6b35" stroke="#1f3b28" strokeWidth="2.5" />
              <path d="M186 78 L193 85 L208 69" stroke="#a6d94a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="ccs-admin-form-side">
            <div className="ccs-admin-form-accent" />
            <h1>Login as an Admin User</h1>

            <form onSubmit={handleLogin}>
              <div className="ccs-admin-pill-input">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Admin Username"
                  autoComplete="username"
                  required
                />
                <User size={18} className="ccs-admin-pill-icon" />
              </div>

              <div className="ccs-admin-pill-input">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                  required
                />
                <Lock size={18} className="ccs-admin-pill-icon" />
              </div>

              {showServerField && (
                <div className="ccs-admin-pill-input">
                  <input
                    type="url"
                    value={apiUrlInput}
                    onChange={(e) => setApiUrlInput(e.target.value)}
                    placeholder="http://127.0.0.1:8000"
                    required
                  />
                </div>
              )}

              {authError && <div className="ccs-admin-err">{authError}</div>}

              <button type="submit" disabled={loggingIn} className="ccs-admin-login-btn">
                {loggingIn ? 'Signing In...' : 'LOGIN'}
              </button>
            </form>

            <div className="ccs-admin-login-links">
              <div>
                <button
                  type="button"
                  onClick={() => setShowServerField((v) => !v)}
                  className="ccs-admin-link-btn"
                >
                  {showServerField ? 'Hide API Server URL' : `API Server: ${apiUrlInput}`}
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
                <a href={`${apiUrlInput.replace(/\/+$/, '')}/admin/`} target="_blank" rel="noreferrer">
                  Django Admin ↗
                </a>
                <Link to="/terms">Terms of use</Link>
                <Link to="/privacy-policy">Privacy policy</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (user.must_change_password) {
    const handleForcePasswordChange = async (e) => {
      e.preventDefault();
      setPwdError('');
      if (pwdForm.next.length < 10) {
        setPwdError('New password must be at least 10 characters.');
        return;
      }
      if (pwdForm.next !== pwdForm.confirm) {
        setPwdError('New passwords do not match.');
        return;
      }
      setChangingPwd(true);
      try {
        await api.changePassword(pwdForm.current, pwdForm.next);
        setUser({ ...user, must_change_password: false });
        setPwdForm({ current: '', next: '', confirm: '' });
        await loadAllData();
        notify('Password changed securely!');
      } catch (err) {
        setPwdError(err.message || 'Could not change password.');
      } finally {
        setChangingPwd(false);
      }
    };

    return (
      <div className="ccs-admin-login-wrap">
        <SEO title="Change Initial Admin Password" path="/admin" noindex />
        <div className="ccs-admin-split-card" style={{ maxWidth: 460, gridTemplateColumns: '1fr' }}>
          <div className="ccs-admin-form-side">
            <div className="ccs-admin-form-accent" />
            <h1>First-Time Login: Change Password</h1>
            <p style={{ fontSize: '0.86rem', color: 'var(--muted)', margin: '-10px 0 18px' }}>
              For security, <strong>{user.username}</strong> must set a new password (min 10 characters).
            </p>
            <form onSubmit={handleForcePasswordChange}>
              <div className="ccs-admin-pill-input">
                <input
                  type="password"
                  required
                  placeholder="Current temporary password"
                  value={pwdForm.current}
                  onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
                />
              </div>
              <div className="ccs-admin-pill-input">
                <input
                  type="password"
                  required
                  placeholder="New strong password (min 10 chars)"
                  value={pwdForm.next}
                  onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })}
                />
              </div>
              <div className="ccs-admin-pill-input">
                <input
                  type="password"
                  required
                  placeholder="Confirm new password"
                  value={pwdForm.confirm}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                />
              </div>
              {pwdError && <div className="ccs-admin-err">{pwdError}</div>}
              <button type="submit" disabled={changingPwd} className="ccs-admin-login-btn">
                {changingPwd ? 'Updating Password...' : 'Update Password & Continue'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const sidebarGroups = [
    {
      title: 'Overview',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      title: 'Catalogue',
      items: [
        { id: 'products', label: 'Products', count: products.length, icon: Package },
        { id: 'categories', label: 'Categories', count: categories.length, icon: FolderPlus },
      ],
    },
    {
      title: 'Content & Media',
      items: [
        { id: 'articles', label: 'Blog / Articles', count: articles.length, icon: BookOpen },
        { id: 'videos', label: 'Videos & Reels', count: videos.length, icon: Video },
        { id: 'photos', label: 'Gallery', count: photos.length, icon: ImageIcon },
      ],
    },
  ];

  const activeNavMeta =
    sidebarGroups.flatMap((g) => g.items).find((it) => it.id === activeTab) ||
    sidebarGroups[0].items[0];

  const handleGlobalSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    setProdQuery(q);
    setProdPage(1);
    setActiveTab('products');
  };

  return (
    <div className="ccs-adm-shell">
      <SEO title="Admin Console" path="/admin" noindex />

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            zIndex: 110,
          }}
        />
      )}

      {/* Dark Navy Left Sidebar */}
      <aside
        className={`ccs-adm-sidebar ${sidebarOpen ? 'is-open' : ''}`}
        aria-label="Admin Navigation"
      >
        <div className="ccs-adm-brand">
          <img src="/images/logo.png" alt="Chitra Crop Science" />
          <div>
            <div className="ccs-adm-brand-title">Chitra Admin</div>
            <div className="ccs-adm-brand-sub">Crop Science CMS</div>
          </div>
        </div>

        <nav style={{ flex: 1, paddingBottom: 18 }}>
          {sidebarGroups.map((grp) => (
            <div key={grp.title}>
              <div className="ccs-adm-nav-label">{grp.title}</div>
              {grp.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`ccs-adm-nav-btn ${activeTab === item.id ? 'is-active' : ''}`}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="ccs-adm-nav-pill">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'grid',
            gap: 8,
          }}
        >
          <Link
            to="/"
            className="ccs-adm-nav-btn"
            style={{ margin: 0, width: '100%', textDecoration: 'none' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <ExternalLink size={16} />
              <span>View Live Site</span>
            </span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="ccs-adm-workspace">
        {/* Clean White Sticky Topbar */}
        <header className="ccs-adm-header">
          <div className="ccs-adm-header-left">
            <button
              type="button"
              className="ccs-adm-burger"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="ccs-adm-page-title">{activeNavMeta.label}</h1>
              <div className="ccs-adm-breadcrumb">
                Chitra Admin / <span>{activeNavMeta.label}</span>
              </div>
            </div>
          </div>

          <div className="ccs-adm-header-right">
            <form onSubmit={handleGlobalSearchSubmit} className="ccs-adm-search-box">
              <Search size={15} color="#64748b" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
              />
            </form>

            <button
              type="button"
              onClick={loadAllData}
              disabled={loadingData}
              className="ccs-admin-btn"
              title="Refresh database"
            >
              <RefreshCw size={14} className={loadingData ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>

            <div className="ccs-adm-profile-wrap">
              <button
                type="button"
                className="ccs-adm-profile-btn"
                onClick={() => setProfileOpen((v) => !v)}
              >
                <span className="ccs-adm-avatar">
                  {(user.username || 'A').slice(0, 1).toUpperCase()}
                </span>
                <span style={{ textAlign: 'left', lineHeight: 1.2 }}>
                  <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>
                    {user.username}
                  </span>
                </span>
                <ChevronDown size={14} color="#64748b" />
              </button>

              {profileOpen && (
                <div className="ccs-adm-dropdown">
                  <a
                    href={`${getApiBase()}/admin/`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setProfileOpen(false)}
                  >
                    <ExternalLink size={14} /> Django Backend Admin
                  </a>
                  <button
                    type="button"
                    className="is-danger"
                    onClick={() => {
                      setProfileOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {toast && (
          <div className={`ccs-admin-toast ${toast.type === 'error' ? 'is-error' : ''}`}>
            <CheckCircle2 size={16} />
            {toast.msg}
          </div>
        )}

        <main className="ccs-adm-content">
            {activeTab === 'dashboard' && (
              <AdminOverview
                stats={stats}
                onNavigate={setActiveTab}
                onQuickAddProduct={() => {
                  setActiveTab('products');
                  openCreateProduct();
                }}
                onQuickAddCategory={() => {
                  setActiveTab('categories');
                  setCatModal({ mode: 'create', data: { ...EMPTY_CATEGORY }, imageFile: null });
                }}
                onQuickAddArticle={() => {
                  setActiveTab('articles');
                  setArtModal({ mode: 'create', data: { ...EMPTY_ARTICLE }, coverFile: null });
                }}
                onQuickAddVideo={() => {
                  setActiveTab('videos');
                  setVidModal({ mode: 'create', data: { ...EMPTY_VIDEO }, videoFile: null, posterFile: null });
                }}
              />
            )}

            {activeTab === 'products' && (
              <div className="ccs-admin-panel">
                <div className="ccs-admin-toolbar">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flex: 1 }}>
                    <div style={{ position: 'relative', minWidth: 210, flex: 1, maxWidth: 290 }}>
                      <Search size={16} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#7a8a7e' }} />
                      <input
                        type="text"
                        value={prodQuery}
                        onChange={(e) => {
                          setProdQuery(e.target.value);
                          setProdPage(1);
                        }}
                        placeholder="Search by name, SKU, or technical..."
                        className="ccs-admin-input"
                        style={{ paddingLeft: 34 }}
                      />
                    </div>
                    <select
                      value={prodCatFilter}
                      onChange={(e) => {
                        setProdCatFilter(e.target.value);
                        setProdPage(1);
                      }}
                      className="ccs-admin-select"
                      style={{ width: 'auto', minWidth: 150 }}
                    >
                      <option value="ALL">All Categories ({products.length})</option>
                      {categories.map((c) => (
                        <option key={c.db_id} value={c.db_id}>
                          {c.short_name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={prodBrandFilter}
                      onChange={(e) => {
                        setProdBrandFilter(e.target.value);
                        setProdPage(1);
                      }}
                      className="ccs-admin-select"
                      style={{ width: 'auto', minWidth: 130 }}
                    >
                      <option value="ALL">All Brands</option>
                      {productBrands.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    <select
                      value={prodStatusFilter}
                      onChange={(e) => {
                        setProdStatusFilter(e.target.value);
                        setProdPage(1);
                      }}
                      className="ccs-admin-select"
                      style={{ width: 'auto', minWidth: 120 }}
                    >
                      <option value="ALL">All Status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="draft">Draft</option>
                    </select>
                    <select
                      value={prodSort}
                      onChange={(e) => setProdSort(e.target.value)}
                      className="ccs-admin-select"
                      style={{ width: 'auto', minWidth: 140 }}
                    >
                      <option value="featured">Featured First</option>
                      <option value="updated">Recently Updated</option>
                      <option value="name">Name (A-Z)</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setImportExportOpen(true)} className="ccs-admin-btn">
                      <FileSpreadsheet size={16} /> Import / Export
                    </button>
                    <button onClick={openCreateProduct} className="ccs-admin-btn ccs-admin-btn-primary">
                      <Plus size={16} /> Add Product
                    </button>
                  </div>
                </div>

                {selectedProdIds.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      marginBottom: 14,
                      borderRadius: 10,
                      background: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                    }}
                  >
                    <strong style={{ fontSize: '0.82rem', color: '#166534' }}>
                      {selectedProdIds.length} selected:
                    </strong>
                    <button type="button" onClick={() => handleBulkProductAction('activate')} className="ccs-admin-btn">
                      Activate
                    </button>
                    <button type="button" onClick={() => handleBulkProductAction('deactivate')} className="ccs-admin-btn">
                      Deactivate
                    </button>
                    <select
                      value={bulkCatTarget}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBulkCatTarget(val);
                        if (val) handleBulkProductAction('set_category', { category_id: val });
                      }}
                      className="ccs-admin-select"
                      style={{ width: 'auto', fontSize: '0.78rem' }}
                    >
                      <option value="">Assign Category...</option>
                      {categories.map((c) => (
                        <option key={c.db_id} value={c.db_id}>{c.short_name}</option>
                      ))}
                    </select>
                    <button type="button" onClick={() => setImportExportOpen(true)} className="ccs-admin-btn">
                      Export Selected
                    </button>
                    <button type="button" onClick={() => setSelectedProdIds([])} className="ccs-admin-btn">
                      Clear
                    </button>
                  </div>
                )}

                <div className="ccs-admin-table-wrap">
                  <table className="ccs-admin-table">
                    <thead>
                      <tr>
                        <th style={{ width: 32 }}>
                          <input
                            type="checkbox"
                            checked={pagedProducts.length > 0 && pagedProducts.every((p) => selectedProdIds.includes(p.id))}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedProdIds(Array.from(new Set([...selectedProdIds, ...pagedProducts.map((p) => p.id)])));
                              } else {
                                const pageIds = new Set(pagedProducts.map((p) => p.id));
                                setSelectedProdIds(selectedProdIds.filter((id) => !pageIds.has(id)));
                              }
                            }}
                          />
                        </th>
                        <th>Image</th>
                        <th>Product &amp; SKU</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Dose</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedProducts.map((p) => {
                        const st = p.status || (p.is_active ? 'active' : 'inactive');
                        return (
                          <tr key={p.id}>
                            <td>
                              <input
                                type="checkbox"
                                checked={selectedProdIds.includes(p.id)}
                                onChange={(e) => {
                                  if (e.target.checked) setSelectedProdIds([...selectedProdIds, p.id]);
                                  else setSelectedProdIds(selectedProdIds.filter((id) => id !== p.id));
                                }}
                              />
                            </td>
                            <td>
                              {p.resolved_image ? (
                                <img
                                  src={p.resolved_image}
                                  alt={p.image_alt || p.name}
                                  style={{ width: 42, height: 42, objectFit: 'contain', borderRadius: 8, background: '#f4f7ee', padding: 3 }}
                                />
                              ) : (
                                <div style={{ width: 42, height: 42, borderRadius: 8, background: '#f0f4ec', display: 'grid', placeItems: 'center', fontSize: 11, color: '#7a8a7e' }}>
                                  N/A
                                </div>
                              )}
                            </td>
                            <td>
                              <div style={{ fontWeight: 700 }}>{p.name}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                                <code>{p.sku || `CCS-${String(p.id).padStart(4, '0')}`}</code> • {p.technicalName || p.slug}
                              </div>
                            </td>
                            <td style={{ fontSize: '0.78rem', fontWeight: 600 }}>{p.category_code}</td>
                            <td>
                              <span
                                className="ccs-admin-badge"
                                style={{
                                  background: st === 'active' ? '#dcfce7' : st === 'draft' ? '#fef3c7' : '#f1f5f9',
                                  color: st === 'active' ? '#15803d' : st === 'draft' ? '#b45309' : '#475569',
                                }}
                              >
                                {st}
                              </span>
                            </td>
                            <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.dose || '—'}</td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <button onClick={() => openEditProduct(p)} className="ccs-admin-btn" style={{ padding: '6px 9px', marginRight: 5 }} title="Edit">
                                <Pencil size={14} />
                              </button>
                              <button onClick={() => handleDuplicateProduct(p)} className="ccs-admin-btn" style={{ padding: '6px 9px', marginRight: 5 }} title="Duplicate as Draft">
                                <Copy size={14} />
                              </button>
                              <button onClick={() => deleteProduct(p)} className="ccs-admin-btn ccs-admin-btn-danger" style={{ padding: '6px 9px' }} title="Delete">
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="ccs-admin-pagination">
                  <span>
                    Showing {pagedProducts.length} of {filteredProducts.length} products (Page {prodPage} / {totalProdPages})
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      disabled={prodPage <= 1}
                      onClick={() => setProdPage((p) => p - 1)}
                      className="ccs-admin-btn"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={prodPage >= totalProdPages}
                      onClick={() => setProdPage((p) => p + 1)}
                      className="ccs-admin-btn"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'categories' && (
              <div className="ccs-admin-panel">
                <div className="ccs-admin-toolbar">
                  <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Product Categories</h2>
                  <button
                    onClick={() => setCatModal({ mode: 'create', data: { ...EMPTY_CATEGORY }, imageFile: null })}
                    className="ccs-admin-btn ccs-admin-btn-primary"
                  >
                    <Plus size={16} /> Add Category
                  </button>
                </div>
                <div className="ccs-admin-grid-3">
                  {categories.map((c) => (
                    <div key={c.db_id} className="ccs-admin-subcard">
                      <div>
                        {c.resolved_image && (
                          <img src={c.resolved_image} alt={c.short_name} style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 10, marginBottom: 10 }} />
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 700 }}>
                          <span>{c.code} (Order: {c.order})</span>
                          <span>{c.product_count} products</span>
                        </div>
                        <h3 style={{ margin: '6px 0 4px', fontSize: '1.05rem' }}>{c.short_name}</h3>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--muted)' }}>{c.description}</p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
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
                              imageFile: null,
                            })
                          }
                          className="ccs-admin-btn"
                        >
                          Edit
                        </button>
                        <button onClick={() => deleteCategory(c)} className="ccs-admin-btn ccs-admin-btn-danger">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'photos' && (
              <div className="ccs-admin-panel">
                <div className="ccs-admin-toolbar">
                  <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Gallery &amp; Media Library</h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <label className="ccs-admin-btn" style={{ cursor: 'pointer' }}>
                      <Plus size={15} /> Bulk Upload Images
                      <input type="file" multiple accept="image/*" onChange={handleBulkPhotoUpload} style={{ display: 'none' }} />
                    </label>
                    <button
                      onClick={() => setPhotoModal({ mode: 'create', data: { ...EMPTY_PHOTO }, imageFile: null })}
                      className="ccs-admin-btn ccs-admin-btn-primary"
                    >
                      <Plus size={16} /> Add Single Photo
                    </button>
                  </div>
                </div>
                <div className="ccs-admin-grid-4">
                  {photos.map((p) => (
                    <div key={p.id} className="ccs-admin-subcard" style={{ padding: 0, overflow: 'hidden' }}>
                      <div style={{ aspectRatio: '1 / 1', background: '#f4f7ee' }}>
                        {p.resolved_image && (
                          <img src={p.resolved_image} alt={p.title_en} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                      </div>
                      <div style={{ padding: 12 }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#164a24' }}>
                          {p.category} • #{p.order}
                        </div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 4 }}>{p.title_en}</div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 10 }}>
                          <button
                            onClick={() =>
                              setPhotoModal({
                                mode: 'edit',
                                id: p.id,
                                data: {
                                  title_en: p.title_en || '',
                                  title_hi: p.title_hi || '',
                                  description: p.description || '',
                                  category: p.category || 'Social Creative',
                                  image_url: p.image_url || '',
                                  order: p.order || 0,
                                  is_active: Boolean(p.is_active),
                                },
                                imageFile: null,
                              })
                            }
                            className="ccs-admin-btn"
                          >
                            Edit
                          </button>
                          <button onClick={() => deletePhoto(p)} className="ccs-admin-btn ccs-admin-btn-danger">
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'videos' && (
              <div className="ccs-admin-panel">
                <div className="ccs-admin-toolbar">
                  <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Videos, Field Reports &amp; Reels</h2>
                  <button
                    onClick={() =>
                      setVidModal({ mode: 'create', data: { ...EMPTY_VIDEO }, videoFile: null, posterFile: null })
                    }
                    className="ccs-admin-btn ccs-admin-btn-primary"
                  >
                    <Plus size={16} /> Upload Video / Reel
                  </button>
                </div>
                <div className="ccs-admin-grid-3">
                  {videos.map((v) => (
                    <div key={v.id} className="ccs-admin-subcard" style={{ padding: 0, overflow: 'hidden' }}>
                      <div style={{ aspectRatio: '16 / 9', background: '#111' }}>
                        {v.resolved_poster ? (
                          <img src={v.resolved_poster} alt={v.title_en} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : null}
                      </div>
                      <div style={{ padding: 14 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{v.title_en}</div>
                        {v.location_en && <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 4 }}>{v.location_en}</div>}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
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
                            className="ccs-admin-btn"
                          >
                            Edit
                          </button>
                          <button onClick={() => deleteVideo(v)} className="ccs-admin-btn ccs-admin-btn-danger">
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'articles' && (
              <div className="ccs-admin-panel">
                <div className="ccs-admin-toolbar">
                  <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Blog &amp; Knowledge Articles</h2>
                  <button
                    onClick={() => setArtModal({ mode: 'create', data: { ...EMPTY_ARTICLE }, coverFile: null })}
                    className="ccs-admin-btn ccs-admin-btn-primary"
                  >
                    <Plus size={16} /> Write Article
                  </button>
                </div>
                <div className="ccs-admin-grid-3">
                  {articles.map((a) => (
                    <div key={a.id} className="ccs-admin-subcard">
                      <div>
                        <span className="ccs-admin-badge">{a.is_published ? 'Published' : 'Draft'} • {a.category}</span>
                        <h3 style={{ margin: '8px 0 6px', fontSize: '0.96rem' }}>{a.title}</h3>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--muted)' }}>{a.excerpt}</p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                        <button
                          onClick={() =>
                            setArtModal({
                              mode: 'edit',
                              id: a.id,
                              data: {
                                title: a.title || '',
                                slug: a.slug || '',
                                category: a.category || 'Crop Guide',
                                crop: a.crop || '',
                                product_name: a.product_name || '',
                                author: a.author || '',
                                excerpt: a.excerpt || '',
                                content: a.content || '',
                                meta_title: a.meta_title || '',
                                meta_description: a.meta_description || '',
                                is_published: Boolean(a.is_published),
                              },
                              coverFile: null,
                            })
                          }
                          className="ccs-admin-btn"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (!window.confirm(`Delete article "${a.title}"?`)) return;
                            await api.deleteArticle(a.id);
                            notify('Article deleted');
                            await loadAllData();
                          }}
                          className="ccs-admin-btn ccs-admin-btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </main>
      </div>

      {/* AGRICULTURAL PRODUCT FORM MODAL */}
      <ProductFormModal
        modal={prodModal}
        setModal={setProdModal}
        categories={categories}
        saving={saving}
        onSave={saveProduct}
        onRefresh={loadAllData}
      />

      <ProductImportExportModal
        open={importExportOpen}
        onClose={() => setImportExportOpen(false)}
        categories={categories}
        brands={productBrands}
        selectedIds={selectedProdIds}
        onRefresh={loadAllData}
        notify={notify}
      />

      {catModal && (
        <ModalShell
          title={catModal.mode === 'create' ? 'Add Category' : `Edit ${catModal.data.short_name}`}
          onClose={() => setCatModal(null)}
        >
          <form onSubmit={saveCategory} style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Category Code *">
                <input
                  required
                  value={catModal.data.code}
                  onChange={(e) => setCatModal({ ...catModal, data: { ...catModal.data, code: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Short Name *">
                <input
                  required
                  value={catModal.data.short_name}
                  onChange={(e) => setCatModal({ ...catModal, data: { ...catModal.data, short_name: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Full Name *">
                <input
                  required
                  value={catModal.data.name}
                  onChange={(e) => setCatModal({ ...catModal, data: { ...catModal.data, name: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Display Order">
                <input
                  type="number"
                  value={catModal.data.order}
                  onChange={(e) => setCatModal({ ...catModal, data: { ...catModal.data, order: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Category Image">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCatModal({ ...catModal, imageFile: e.target.files?.[0] || null })}
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                rows={3}
                value={catModal.data.description}
                onChange={(e) => setCatModal({ ...catModal, data: { ...catModal.data, description: e.target.value } })}
                className="ccs-admin-textarea"
              />
            </Field>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" onClick={() => setCatModal(null)} className="ccs-admin-btn">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="ccs-admin-btn ccs-admin-btn-primary">
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {artModal && (
        <ModalShell
          title={artModal.mode === 'create' ? 'Write New Article' : `Edit: ${artModal.data.title}`}
          onClose={() => setArtModal(null)}
        >
          <form onSubmit={saveArticle} style={{ display: 'grid', gap: 12 }}>
            <Field label="Article Title *">
              <input
                required
                value={artModal.data.title}
                onChange={(e) => setArtModal({ ...artModal, data: { ...artModal.data, title: e.target.value } })}
                className="ccs-admin-input"
              />
            </Field>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Category">
                <input
                  value={artModal.data.category}
                  onChange={(e) => setArtModal({ ...artModal, data: { ...artModal.data, category: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Crop">
                <input
                  value={artModal.data.crop}
                  onChange={(e) => setArtModal({ ...artModal, data: { ...artModal.data, crop: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
            </div>
            <Field label="Excerpt">
              <textarea
                rows={2}
                value={artModal.data.excerpt}
                onChange={(e) => setArtModal({ ...artModal, data: { ...artModal.data, excerpt: e.target.value } })}
                className="ccs-admin-textarea"
              />
            </Field>
            <Field label="Full Content">
              <textarea
                rows={5}
                value={artModal.data.content}
                onChange={(e) => setArtModal({ ...artModal, data: { ...artModal.data, content: e.target.value } })}
                className="ccs-admin-textarea"
              />
            </Field>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={artModal.data.is_published}
                onChange={(e) => setArtModal({ ...artModal, data: { ...artModal.data, is_published: e.target.checked } })}
              />
              Published on Website
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" onClick={() => setArtModal(null)} className="ccs-admin-btn">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="ccs-admin-btn ccs-admin-btn-primary">
                {saving ? 'Saving...' : 'Save Article'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {cropModal && (
        <ModalShell
          title={cropModal.mode === 'create' ? 'Add Crop Profile' : `Edit ${cropModal.data.name}`}
          onClose={() => setCropModal(null)}
        >
          <form onSubmit={saveCrop} style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Crop ID Slug *">
                <input
                  required
                  value={cropModal.data.crop_id}
                  onChange={(e) => setCropModal({ ...cropModal, data: { ...cropModal.data, crop_id: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Crop Name *">
                <input
                  required
                  value={cropModal.data.name}
                  onChange={(e) => setCropModal({ ...cropModal, data: { ...cropModal.data, name: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
            </div>
            <Field label="Season">
              <input
                value={cropModal.data.season}
                onChange={(e) => setCropModal({ ...cropModal, data: { ...cropModal.data, season: e.target.value } })}
                className="ccs-admin-input"
              />
            </Field>
            <Field label="Focus">
              <textarea
                rows={2}
                value={cropModal.data.focus}
                onChange={(e) => setCropModal({ ...cropModal, data: { ...cropModal.data, focus: e.target.value } })}
                className="ccs-admin-textarea"
              />
            </Field>
            <Field label="Challenges (comma-separated)">
              <input
                value={cropModal.data.challengesText}
                onChange={(e) => setCropModal({ ...cropModal, data: { ...cropModal.data, challengesText: e.target.value } })}
                className="ccs-admin-input"
              />
            </Field>
            <Field label="Recommended Product Slugs (comma-separated)">
              <input
                value={cropModal.data.recommendedText}
                onChange={(e) => setCropModal({ ...cropModal, data: { ...cropModal.data, recommendedText: e.target.value } })}
                className="ccs-admin-input"
              />
            </Field>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" onClick={() => setCropModal(null)} className="ccs-admin-btn">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="ccs-admin-btn ccs-admin-btn-primary">
                {saving ? 'Saving...' : 'Save Crop Profile'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {vidModal && (
        <ModalShell
          title={vidModal.mode === 'create' ? 'Upload Video / Reel' : 'Edit Video'}
          onClose={() => setVidModal(null)}
        >
          <form onSubmit={saveVideo} style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Placement Type">
                <select
                  value={vidModal.data.media_type}
                  onChange={(e) => setVidModal({ ...vidModal, data: { ...vidModal.data, media_type: e.target.value } })}
                  className="ccs-admin-select"
                >
                  <option value="field_report">Farmer Field Inspection (Reviews)</option>
                  <option value="farmer_reel">Vertical Farmer Reel (Reviews)</option>
                  <option value="gallery_reel">Product / Brand Reel (Gallery)</option>
                </select>
              </Field>
              <Field label="Product Tag">
                <input
                  value={vidModal.data.product_tag}
                  onChange={(e) => setVidModal({ ...vidModal, data: { ...vidModal.data, product_tag: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Title (English) *">
                <input
                  required
                  value={vidModal.data.title_en}
                  onChange={(e) => setVidModal({ ...vidModal, data: { ...vidModal.data, title_en: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Title (Hindi)">
                <input
                  value={vidModal.data.title_hi}
                  onChange={(e) => setVidModal({ ...vidModal, data: { ...vidModal.data, title_hi: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Upload Video">
                <input type="file" accept="video/*" onChange={(e) => setVidModal({ ...vidModal, videoFile: e.target.files?.[0] || null })} />
              </Field>
              <Field label="Upload Poster">
                <input type="file" accept="image/*" onChange={(e) => setVidModal({ ...vidModal, posterFile: e.target.files?.[0] || null })} />
              </Field>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" onClick={() => setVidModal(null)} className="ccs-admin-btn">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="ccs-admin-btn ccs-admin-btn-primary">
                {saving ? 'Uploading...' : 'Save Video'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {photoModal && (
        <ModalShell
          title={photoModal.mode === 'create' ? 'Upload Gallery Photo' : 'Edit Photo'}
          onClose={() => setPhotoModal(null)}
        >
          <form onSubmit={savePhoto} style={{ display: 'grid', gap: 12 }}>
            <Field label="Title (English) *">
              <input
                required
                value={photoModal.data.title_en}
                onChange={(e) => setPhotoModal({ ...photoModal, data: { ...photoModal.data, title_en: e.target.value } })}
                className="ccs-admin-input"
              />
            </Field>
            <Field label="Description">
              <textarea
                rows={2}
                value={photoModal.data.description}
                onChange={(e) => setPhotoModal({ ...photoModal, data: { ...photoModal.data, description: e.target.value } })}
                className="ccs-admin-textarea"
              />
            </Field>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Category">
                <input
                  value={photoModal.data.category}
                  onChange={(e) => setPhotoModal({ ...photoModal, data: { ...photoModal.data, category: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
              <Field label="Display Order">
                <input
                  type="number"
                  value={photoModal.data.order}
                  onChange={(e) => setPhotoModal({ ...photoModal, data: { ...photoModal.data, order: e.target.value } })}
                  className="ccs-admin-input"
                />
              </Field>
            </div>
            <Field label="Upload Image">
              <input type="file" accept="image/*" onChange={(e) => setPhotoModal({ ...photoModal, imageFile: e.target.files?.[0] || null })} />
            </Field>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" onClick={() => setPhotoModal(null)} className="ccs-admin-btn">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="ccs-admin-btn ccs-admin-btn-primary">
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
    <div className="ccs-admin-modal-bg">
      <div className="ccs-admin-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, marginBottom: 14, borderBottom: '1px solid #eef2ea' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{title}</h3>
          <button onClick={onClose} className="ccs-admin-btn" style={{ padding: 6 }}>
            <X size={16} />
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
      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--deep)', marginBottom: 5 }}>
        {label}
      </label>
      {children}
    </div>
  );
}
