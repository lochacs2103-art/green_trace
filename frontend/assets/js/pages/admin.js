/**
 * Green Trace — Admin JS (shared utility)
 */

function checkAdminAuth() {
  const token = localStorage.getItem('gt_admin_token');
  if (!token) {
    window.location.href = '/admin/index.html';
    return false;
  }
  return true;
}

async function adminLogin(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const btn = document.getElementById('login-btn');
  const errEl = document.getElementById('login-error');

  if (!username || !password) {
    if (errEl) errEl.textContent = 'Vui lòng nhập đầy đủ thông tin đăng nhập.';
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Đang đăng nhập...';
  if (errEl) errEl.textContent = '';

  try {
    const result = await api.admin.login(username, password);
    localStorage.setItem('gt_admin_token', result.token);
    localStorage.setItem('gt_admin_user', result.username);
    window.location.href = '/admin/index.html';
  } catch (err) {
    if (errEl) errEl.textContent = err.message;
    btn.disabled = false;
    btn.textContent = 'Đăng nhập';
  }
}

async function adminLogout() {
  try {
    await api.admin.logout();
  } catch {}
  localStorage.removeItem('gt_admin_token');
  localStorage.removeItem('gt_admin_user');
  window.location.href = '/admin/index.html';
}

// Order status translations
const ORDER_STATUS = {
  pending: { label: 'Chờ xác nhận', cls: 'badge-pending' },
  confirmed: { label: 'Đã xác nhận', cls: 'badge-verified' },
  shipping: { label: 'Đang giao', cls: 'badge-vietgap' },
  delivered: { label: 'Đã giao', cls: 'badge-organic' },
  cancelled: { label: 'Đã huỷ', cls: 'badge-recalled' },
};

const SUPPORT_STATUS = {
  open: { label: 'Mới', cls: 'badge-pending' },
  in_progress: { label: 'Đang xử lý', cls: 'badge-vietgap' },
  resolved: { label: 'Đã giải quyết', cls: 'badge-verified' },
  closed: { label: 'Đã đóng', cls: 'badge-expired' },
};

const BATCH_STATUS = {
  pending: { label: 'Chờ xác minh', cls: 'badge-pending' },
  verified: { label: 'Đã xác minh', cls: 'badge-verified' },
  recalled: { label: 'Đã thu hồi', cls: 'badge-recalled' },
  expired: { label: 'Hết hạn', cls: 'badge-expired' },
};

window.checkAdminAuth = checkAdminAuth;
window.adminLogin = adminLogin;
window.adminLogout = adminLogout;
window.ORDER_STATUS = ORDER_STATUS;
window.SUPPORT_STATUS = SUPPORT_STATUS;
window.BATCH_STATUS = BATCH_STATUS;
