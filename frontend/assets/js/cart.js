/**
 * Green Trace — Cart Manager
 * Quản lý giỏ hàng với localStorage
 */

const CART_KEY = 'gt_cart';

const cart = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  },

  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    this._dispatchUpdate();
  },

  _dispatchUpdate() {
    window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { count: this.count() } }));
  },

  count() {
    return this.get().reduce((sum, item) => sum + item.quantity, 0);
  },

  subtotal() {
    return this.get().reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  /**
   * Thêm vào giỏ hàng
   * @param {Object} product - { id, name, slug, price, unit, image, batch_code, batch_status }
   * @param {number} quantity
   */
  addItem(product, quantity = 1) {
    if (product.batch_status === 'recalled') {
      throw new Error('Không thể thêm sản phẩm từ lô hàng đã bị thu hồi vào giỏ hàng.');
    }

    const items = this.get();
    const existing = items.find(i => i.id === product.id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        unit: product.unit || 'sản phẩm',
        image: product.image || null,
        batch_code: product.batch_code || null,
        batch_status: product.batch_status || null,
        quantity,
      });
    }

    this.save(items);
    return true;
  },

  removeItem(productId) {
    const items = this.get().filter(i => i.id !== productId);
    this.save(items);
  },

  updateQuantity(productId, quantity) {
    const items = this.get();
    const item = items.find(i => i.id === productId);
    if (!item) return;
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    item.quantity = quantity;
    this.save(items);
  },

  clear() {
    localStorage.removeItem(CART_KEY);
    this._dispatchUpdate();
  },
};

// Cập nhật số lượng giỏ hàng trong navbar
function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-count');
  const count = cart.count();
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'inline-flex' : 'none';
  });
}

// Format tiền VNĐ
function formatPrice(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

// Màu gradient cho ảnh placeholder theo sản phẩm
const PRODUCT_COLORS = {
  'mat-ong': ['#f59e0b', '#d97706', '#fde68a'],
  'tra':     ['#22c55e', '#16a34a', '#bbf7d0'],
  'gao':     ['#f5c842', '#d4a017', '#fef3c7'],
  'ca-phe':  ['#78350f', '#92400e', '#fde68a'],
  'tieu':    ['#dc2626', '#b91c1c', '#fecaca'],
  default:   ['#7a9e7e', '#2d6b44', '#d1fae5'],
};

function getProductColor(slug = '') {
  for (const [key, colors] of Object.entries(PRODUCT_COLORS)) {
    if (slug.includes(key)) return colors;
  }
  return PRODUCT_COLORS.default;
}

function buildProductImagePlaceholder(slug, emoji = '🌿') {
  const [c1, c2] = getProductColor(slug);
  return `<div class="product-card__image-placeholder" style="background: linear-gradient(135deg, ${c1} 0%, ${c2} 100%)">${emoji}</div>`;
}

const PRODUCT_EMOJIS = {
  'mat-ong': '🍯', 'tra': '🍵', 'gao': '🌾',
  'ca-phe': '☕', 'tieu': '🌶️', 'ca-': '🐟',
  'rau': '🥬', 'dua': '🥥', default: '🌿'
};

function getProductEmoji(slug = '') {
  for (const [key, emoji] of Object.entries(PRODUCT_EMOJIS)) {
    if (slug.includes(key)) return emoji;
  }
  return PRODUCT_EMOJIS.default;
}

function buildBadgeHTML(badge) {
  const map = {
    'OCOP 5 Sao': 'badge-ocop',
    'OCOP 4 Sao': 'badge-ocop',
    'OCOP 3 Sao': 'badge-ocop',
    'Organic': 'badge-organic',
    'VietGAP': 'badge-vietgap',
    'Kiểm nghiệm Lab': 'badge-lab',
    'Truy xuất theo lô': 'badge-traceable',
    'Chỉ dẫn địa lý': 'badge-geo',
  };
  const cls = map[badge] || 'badge-traceable';
  return `<span class="badge ${cls}">${badge}</span>`;
}

function buildStatusBadge(status) {
  const map = {
    'verified': ['badge-verified', '✓ Đã xác minh'],
    'recalled': ['badge-recalled', '⚠ Đã thu hồi'],
    'pending':  ['badge-pending',  '⏳ Đang xử lý'],
    'expired':  ['badge-expired',  '⌛ Hết hiệu lực'],
    'draft':    ['badge-expired',  '📝 Bản nháp'],
  };
  const [cls, label] = map[status] || ['badge-expired', status];
  return `<span class="badge ${cls}">${label}</span>`;
}

// Khởi động
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();

  // Mobile nav toggle
  const toggle = document.querySelector('.navbar__toggle');
  const mobileMenu = document.querySelector('.navbar__mobile');
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('open');
      }
    });
  }

  // Đánh dấu link active theo URL hiện tại
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.includes(currentPage)) {
      link.classList.add('active');
    }
  });
});

// Lắng nghe sự kiện cập nhật giỏ hàng
window.addEventListener('cartUpdated', updateCartBadge);
