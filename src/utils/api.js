const DEFAULT_API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://127.0.0.1:8000';

const TOKEN_KEY = 'ccs_admin_token';
const API_BASE_KEY = 'ccs_api_base';

export function getApiBase() {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(API_BASE_KEY);
    if (saved) return saved.replace(/\/+$/, '');
  }
  return DEFAULT_API_BASE;
}

export function setApiBase(url) {
  if (typeof window === 'undefined') return;
  if (url && url.trim()) {
    window.localStorage.setItem(API_BASE_KEY, url.trim().replace(/\/+$/, ''));
  } else {
    window.localStorage.removeItem(API_BASE_KEY);
  }
}

export function getAdminToken() {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, { method = 'GET', body = null, isFormData = false, auth = true } = {}) {
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getAdminToken();
    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }
  }

  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text || 'Unexpected server response' };
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      setAdminToken('');
    }
    const errMsg =
      data?.detail ||
      (typeof data === 'object' && data
        ? Object.entries(data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
            .join(' | ')
        : `HTTP ${res.status}`);
    const err = new Error(errMsg);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Public
  getBootstrap: () => request('/api/bootstrap/', { auth: false }),
  submitEnquiry: (payload) =>
    request('/api/enquiries/', { method: 'POST', body: payload, auth: false }),

  // Auth
  login: async (username, password) => {
    const res = await request('/api/admin/login/', {
      method: 'POST',
      body: { username, password },
      auth: false,
    });
    if (res?.token) setAdminToken(res.token);
    return res;
  },
  logout: async () => {
    try {
      await request('/api/admin/logout/', { method: 'POST' });
    } finally {
      setAdminToken('');
    }
  },
  me: () => request('/api/admin/me/'),
  changePassword: async (current_password, new_password) => {
    const res = await request('/api/admin/change-password/', {
      method: 'POST',
      body: { current_password, new_password },
    });
    if (res?.token) setAdminToken(res.token);
    return res;
  },

  // Dashboard Stats & Media Library
  getStats: () => request('/api/admin/stats/'),
  getMediaLibrary: () => request('/api/admin/media-library/'),

  // Categories
  listCategories: () => request('/api/admin/categories/'),
  createCategory: (formData) =>
    request('/api/admin/categories/', {
      method: 'POST',
      body: formData,
      isFormData: formData instanceof FormData,
    }),
  updateCategory: (id, formData) =>
    request(`/api/admin/categories/${id}/`, {
      method: 'PATCH',
      body: formData,
      isFormData: formData instanceof FormData,
    }),
  deleteCategory: (id) =>
    request(`/api/admin/categories/${id}/`, { method: 'DELETE' }),

  // Products
  listProducts: () => request('/api/admin/products/'),
  createProduct: (formData) =>
    request('/api/admin/products/', { method: 'POST', body: formData, isFormData: true }),
  updateProduct: (id, formData) =>
    request(`/api/admin/products/${id}/`, { method: 'PATCH', body: formData, isFormData: true }),
  deleteProduct: (id) =>
    request(`/api/admin/products/${id}/`, { method: 'DELETE' }),
  uploadProductImages: (id, formData) =>
    request(`/api/admin/products/${id}/upload-images/`, {
      method: 'POST',
      body: formData,
      isFormData: true,
    }),
  deleteProductImage: (id, imageId) =>
    request(`/api/admin/products/${id}/delete-image/${imageId}/`, { method: 'DELETE' }),
  duplicateProduct: (id) =>
    request(`/api/admin/products/${id}/duplicate/`, { method: 'POST' }),
  bulkProductAction: (payload) =>
    request('/api/admin/products/bulk-action/', { method: 'POST', body: payload }),
  previewProductImport: (formData) =>
    request('/api/admin/products/import-preview/', {
      method: 'POST',
      body: formData,
      isFormData: true,
    }),
  confirmProductImport: (payload) =>
    request('/api/admin/products/import-confirm/', { method: 'POST', body: payload }),
  downloadBlob: async (path, filename) => {
    const token = getAdminToken();
    const res = await fetch(`${getApiBase()}${path}`, {
      headers: token ? { Authorization: `Token ${token}` } : {},
    });
    if (!res.ok) throw new Error(`Download failed (HTTP ${res.status})`);
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },

  // Videos
  listVideos: () => request('/api/admin/videos/'),
  createVideo: (formData) =>
    request('/api/admin/videos/', { method: 'POST', body: formData, isFormData: true }),
  updateVideo: (id, formData) =>
    request(`/api/admin/videos/${id}/`, { method: 'PATCH', body: formData, isFormData: true }),
  deleteVideo: (id) =>
    request(`/api/admin/videos/${id}/`, { method: 'DELETE' }),

  // Gallery Photos
  listPhotos: () => request('/api/admin/photos/'),
  createPhoto: (formData) =>
    request('/api/admin/photos/', { method: 'POST', body: formData, isFormData: true }),
  bulkUploadPhotos: (formData) =>
    request('/api/admin/photos/bulk-upload/', { method: 'POST', body: formData, isFormData: true }),
  updatePhoto: (id, formData) =>
    request(`/api/admin/photos/${id}/`, { method: 'PATCH', body: formData, isFormData: true }),
  deletePhoto: (id) =>
    request(`/api/admin/photos/${id}/`, { method: 'DELETE' }),

  // Articles / Blog
  listArticles: () => request('/api/admin/articles/'),
  createArticle: (formData) =>
    request('/api/admin/articles/', {
      method: 'POST',
      body: formData,
      isFormData: formData instanceof FormData,
    }),
  updateArticle: (id, formData) =>
    request(`/api/admin/articles/${id}/`, {
      method: 'PATCH',
      body: formData,
      isFormData: formData instanceof FormData,
    }),
  deleteArticle: (id) =>
    request(`/api/admin/articles/${id}/`, { method: 'DELETE' }),

  // Crop Profiles
  listCrops: () => request('/api/admin/crops/'),
  createCrop: (payload) =>
    request('/api/admin/crops/', { method: 'POST', body: payload }),
  updateCrop: (id, payload) =>
    request(`/api/admin/crops/${id}/`, { method: 'PATCH', body: payload }),
  deleteCrop: (id) =>
    request(`/api/admin/crops/${id}/`, { method: 'DELETE' }),

  // Website Content Sections
  listContent: () => request('/api/admin/content/'),
  createContent: (payload) =>
    request('/api/admin/content/', { method: 'POST', body: payload }),
  updateContent: (id, payload) =>
    request(`/api/admin/content/${id}/`, { method: 'PATCH', body: payload }),

  // FAQs
  listFaqs: (q = '') =>
    request(`/api/admin/faqs/${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  mutateFaq: (payload) =>
    request('/api/admin/faqs/', { method: 'POST', body: payload }),

  // Site Settings
  getSettings: () => request('/api/admin/settings/current/'),
  updateSettings: (payload) =>
    request('/api/admin/settings/current/', { method: 'PATCH', body: payload }),

  // Enquiries
  listEnquiries: () => request('/api/admin/enquiries/'),
  updateEnquiryStatus: (id, status) =>
    request(`/api/admin/enquiries/${id}/`, { method: 'PATCH', body: { status } }),
  updateEnquiry: (id, payload) =>
    request(`/api/admin/enquiries/${id}/`, { method: 'PATCH', body: payload }),
  deleteEnquiry: (id) =>
    request(`/api/admin/enquiries/${id}/`, { method: 'DELETE' }),

  // Admin Users & Activity Logs
  listUsers: () => request('/api/admin/users/'),
  createUser: (payload) =>
    request('/api/admin/users/', { method: 'POST', body: payload }),
  updateUser: (id, payload) =>
    request(`/api/admin/users/${id}/`, { method: 'PATCH', body: payload }),
  deleteUser: (id) =>
    request(`/api/admin/users/${id}/`, { method: 'DELETE' }),
  listActivityLogs: () => request('/api/admin/activity-logs/'),
};
