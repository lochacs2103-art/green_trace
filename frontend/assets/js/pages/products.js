/**
 * Green Trace — Products listing page JS
 */

const PRODUCT_STYLES = {
  'Mật ong & sản phẩm ong': { bg: 'linear-gradient(135deg, #fef3c7, #fcd34d)', emoji: '🍯' },
  'Trà & thảo mộc': { bg: 'linear-gradient(135deg, #d1fae5, #6ee7b7)', emoji: '🍵' },
  'Gạo & ngũ cốc': { bg: 'linear-gradient(135deg, #fef9c3, #fde68a)', emoji: '🌾' },
  'Rau củ sạch': { bg: 'linear-gradient(135deg, #dcfce7, #86efac)', emoji: '🥬' },
};

function getProductStyle(category) {
  return PRODUCT_STYLES[category] || { bg: 'linear-gradient(135deg, #f1f5f9, #cbd5e1)', emoji: '📦' };
}

let allProducts = [];

function renderProductCard(product) {
  const isRecalled = product.batch_status === 'recalled';
  const style = getProductStyle(product.category);
  const badges = (product.badges || []).slice(0, 3);

  return `
    <div class="product-card${isRecalled ? ' product-card--recalled' : ''}">
      <a href="/product-detail.html?slug=${product.slug}">
        <div class="product-card__image">
          <div class="product-card__img-placeholder" style="background:${style.bg}">
            ${style.emoji}
          </div>
        </div>
      </a>
      <div class="product-card__body">
        <div class="product-card__badges">
          ${badges.map(b => getBadgeHtml(b)).join('')}
        </div>
        <div class="product-card__name">
          <a href="/product-detail.html?slug=${product.slug}">${product.name}</a>
        </div>
        <div class="product-card__locality">📍 ${product.locality || '—'}</div>
        <div>
          <span class="product-card__price">${formatVND(product.price)}</span>
          <span class="product-card__unit">/ ${product.unit || 'sản phẩm'}</span>
        </div>
      </div>
      <div class="product-card__footer">
        <a href="/product-detail.html?slug=${product.slug}" class="btn btn-outline btn-sm">Xem chi tiết →</a>
        ${!isRecalled ? `<button onclick="addToCartFromList(${product.id})" class="btn btn-primary btn-sm">+ Giỏ hàng</button>` : '<span style="font-size:var(--text-xs);color:var(--color-warning);font-weight:600">Đã thu hồi</span>'}
      </div>
    </div>
  `;
}

function addToCartFromList(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;
  const style = getProductStyle(product.category);
  cart.addToCart({
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    unit: product.unit,
    batch_code: product.active_batch_code,
    batch_status: product.batch_status,
    emoji: style.emoji,
  }, 1);
}

async function loadProducts() {
  const params = getFilters();
  const grid = document.getElementById('products-grid');
  const countEl = document.getElementById('products-count');

  grid.innerHTML = `<div class="loading-state" style="grid-column:1/-1"><div class="spinner"></div><span>Đang tải sản phẩm...</span></div>`;

  try {
    allProducts = await api.products.list(params);
    countEl.textContent = `${allProducts.length} sản phẩm`;

    if (allProducts.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state__icon">🔍</div><div class="empty-state__title">Không tìm thấy sản phẩm</div><div class="empty-state__text">Thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm</div></div>`;
      return;
    }

    grid.innerHTML = allProducts.map(renderProductCard).join('');
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-warning" style="grid-column:1/-1"><span class="alert-icon">⚠</span><div>Không thể tải sản phẩm: ${err.message}</div></div>`;
  }
}

function getFilters() {
  const params = {};

  const searchVal = document.getElementById('search-input')?.value.trim();
  if (searchVal) params.search = searchVal;

  const sortVal = document.getElementById('sort-select')?.value;
  if (sortVal && sortVal !== 'default') params.sort = sortVal;

  const categories = [...document.querySelectorAll('input[name="category"]:checked')].map(el => el.value);
  if (categories.length === 1) params.category = categories[0];

  const badges = [...document.querySelectorAll('input[name="badge"]:checked')].map(el => el.value);
  if (badges.length > 0) params.badges = badges.join(',');

  return params;
}

function bindFilters() {
  document.querySelectorAll('input[name="category"], input[name="badge"]').forEach(el => {
    el.addEventListener('change', loadProducts);
  });

  let searchTimer;
  document.getElementById('search-input')?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadProducts, 400);
  });

  document.getElementById('sort-select')?.addEventListener('change', loadProducts);

  document.getElementById('clear-filters')?.addEventListener('click', () => {
    document.querySelectorAll('input[name="category"], input[name="badge"]').forEach(el => el.checked = false);
    document.getElementById('search-input').value = '';
    document.getElementById('sort-select').value = 'default';
    loadProducts();
  });

  // Filter toggle on mobile
  document.getElementById('filter-toggle')?.addEventListener('click', () => {
    document.getElementById('filter-sidebar-collapse')?.classList.toggle('open');
  });
}

// Check URL params for pre-filter
function initFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  if (category) {
    const checkbox = document.querySelector(`input[name="category"][value="${CSS.escape(category)}"]`);
    if (checkbox) checkbox.checked = true;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initFromUrl();
  bindFilters();
  loadProducts();

  // Mobile nav
  const hamburger = document.querySelector('.navbar__hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
});
