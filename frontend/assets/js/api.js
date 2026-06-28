/**
 * Green Trace — API Client
 * Wrapper trung tâm cho tất cả call backend
 */

const API_BASE = `${window.location.origin}/api`;

const api = {
  _getToken() {
    return localStorage.getItem('gt_admin_token');
  },

  async _request(method, path, data = null, isAdmin = false) {
    const headers = { 'Content-Type': 'application/json' };
    if (isAdmin) {
      const token = this._getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (data) options.body = JSON.stringify(data);

    try {
      const res = await fetch(`${API_BASE}${path}`, options);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Lỗi không xác định từ server.');
      return json;
    } catch (err) {
      if (err instanceof TypeError) {
  throw new Error('Không thể kết nối đến server. Hãy đảm bảo backend đang chạy và bạn đang mở web bằng đúng link server hoặc link Cloudflare.');
}
      throw err;
    }
  },

  get:    (path)        => api._request('GET',    path),
  post:   (path, data)  => api._request('POST',   path, data),
  put:    (path, data)  => api._request('PUT',    path, data),
  delete: (path)        => api._request('DELETE', path),

  adminGet:  (path)       => api._request('GET',  path, null, true),
  adminPost: (path, data) => api._request('POST',  path, data, true),
  adminPut:  (path, data) => api._request('PUT',   path, data, true),

  // Product APIs
  products: {
    list:     (params = {}) => api.get(`/products?${new URLSearchParams(params)}`),
    featured: ()            => api.get('/products/featured'),
    detail:   (slug)        => api.get(`/products/${slug}`),
    adminList: ()           => api.adminGet('/products/admin/all'),
    create:   (data)        => api.adminPost('/products', data),
    update:   (id, data)    => api.adminPut(`/products/${id}`, data),
  },

  // Batch APIs
  batches: {
    getByCode: (code)      => api.get(`/batches/${code}`),
    list:      ()          => api.adminGet('/batches'),
    create:    (data)      => api.adminPost('/batches', data),
    update:    (id, data)  => api.adminPut(`/batches/${id}`, data),
  },

  // Order APIs
  orders: {
    create:      (data)       => api.post('/orders', data),
    getByCode:   (code)       => api.get(`/orders/${code}`),
    list:        ()           => api.adminGet('/orders'),
    updateStatus:(id, status) => api.adminPut(`/orders/${id}/status`, { status }),
  },

  // Support APIs
  support: {
    create:      (data)       => api.post('/support', data),
    list:        ()           => api.adminGet('/support'),
    updateStatus:(id, status) => api.adminPut(`/support/${id}/status`, { status }),
  },

  // Admin APIs
  admin: {
    login:      (credentials) => api.post('/admin/login', credentials),
    logout:     ()            => api.adminPost('/admin/logout'),
    stats:      ()            => api.adminGet('/admin/stats'),
    producers:  ()            => api.adminGet('/admin/producers'),
  },

  // User Auth APIs
  auth: {
    login:    (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data)
  }
};

// Global Auth Check for User
(function checkUserAuth() {
  const path = window.location.pathname;
  // Các trang không yêu cầu đăng nhập:
  if (path.includes('/admin/') || path.includes('login.html') || path.includes('traceability.html')) {
    return; // Bỏ qua check
  }
  const token = localStorage.getItem('gt_user_token');
  if (!token) {
    // Nếu chưa có token, chuyển hướng về login
    window.location.href = 'login.html';
  }
})();

// Hiển thị lỗi thân thiện
function showApiError(err, containerSelector = null) {
  const msg = err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
  if (containerSelector) {
    const el = document.querySelector(containerSelector);
    if (el) {
      el.innerHTML = `
        <div class="alert alert-danger">
          <span class="alert__icon">⚠️</span>
          <div class="alert__body">
            <div class="alert__title">Có lỗi xảy ra</div>
            ${msg}
          </div>
        </div>`;
    }
  } else {
    console.error('API Error:', msg);
  }
}
