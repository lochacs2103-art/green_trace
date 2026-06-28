/**
 * Green Trace — Product Detail page JS
 */

const PRODUCT_STYLES = {
  'Mật ong & sản phẩm ong': { bg: 'linear-gradient(135deg, #fef3c7, #fcd34d)', emoji: '🍯' },
  'Trà & thảo mộc': { bg: 'linear-gradient(135deg, #d1fae5, #6ee7b7)', emoji: '🍵' },
  'Gạo & ngũ cốc': { bg: 'linear-gradient(135deg, #fef9c3, #fde68a)', emoji: '🌾' },
  'Rau củ sạch': { bg: 'linear-gradient(135deg, #dcfce7, #86efac)', emoji: '🥬' },
};

function getStyle(category) {
  return PRODUCT_STYLES[category] || { bg: 'linear-gradient(135deg, #f1f5f9, #cbd5e1)', emoji: '📦' };
}

let currentProduct = null;
let currentQty = 1;

function renderBatchStatus(batch) {
  if (!batch) return '';
  const statusMap = {
    verified: `<span class="badge badge-verified">✓ Đã xác minh</span>`,
    recalled: `<span class="badge badge-recalled">⚠ Đã thu hồi</span>`,
    pending: `<span class="badge badge-pending">⌛ Đang chờ xác minh</span>`,
  };
  return statusMap[batch.status] || statusMap.pending;
}

function renderRecallBanner(batch) {
  if (!batch || batch.status !== 'recalled') return '';
  return `
    <div class="recall-banner">
      <div class="recall-banner__icon">⛔</div>
      <div class="recall-banner__content">
        <div class="recall-banner__title">Lô hàng này đã bị thu hồi</div>
        <div class="recall-banner__text">${batch.recall_reason || 'Lô hàng đã bị thu hồi theo quyết định của nhà sản xuất hoặc cơ quan quản lý.'}</div>
      </div>
    </div>
  `;
}

function renderCertMiniList(certifications) {
  if (!certifications || certifications.length === 0) return '';
  return `
    <div class="cert-mini-list">
      ${certifications.map(c => `<div class="cert-mini-item">🏅 ${c.name}</div>`).join('')}
    </div>
  `;
}

function renderRelated(products) {
  if (!products || products.length === 0) return '';
  return products.map(p => {
    const style = getStyle(p.category);
    return `
      <div class="product-card">
        <a href="/product-detail.html?slug=${p.slug}">
          <div class="product-card__image">
            <div class="product-card__img-placeholder" style="background:${style.bg}">${style.emoji}</div>
          </div>
        </a>
        <div class="product-card__body">
          <div class="product-card__name"><a href="/product-detail.html?slug=${p.slug}">${p.name}</a></div>
          <div class="product-card__locality">📍 ${p.locality || '—'}</div>
          <div><span class="product-card__price">${formatVND(p.price)}</span></div>
        </div>
        <div class="product-card__footer">
          <a href="/product-detail.html?slug=${p.slug}" class="btn btn-outline btn-sm">Xem chi tiết</a>
        </div>
      </div>
    `;
  }).join('');
}

async function loadProduct() {
  const slug = new URLSearchParams(window.location.search).get('slug');
  if (!slug) {
    document.getElementById('product-content').innerHTML = `
      <div class="empty-state"><div class="empty-state__icon">❓</div><div class="empty-state__title">Không tìm thấy sản phẩm</div><a href="/products.html" class="btn btn-primary">Xem tất cả sản phẩm</a></div>`;
    return;
  }

  document.getElementById('product-content').innerHTML = `<div class="loading-state"><div class="spinner"></div><span>Đang tải...</span></div>`;

  try {
    const product = await api.products.get(slug);
    currentProduct = product;
    document.title = `${product.name} — Green Trace`;
    renderProduct(product);
  } catch (err) {
    document.getElementById('product-content').innerHTML = `
      <div class="empty-state"><div class="empty-state__icon">❌</div><div class="empty-state__title">Không tìm thấy sản phẩm</div><div class="empty-state__text">${err.message}</div><a href="/products.html" class="btn btn-primary">Xem tất cả sản phẩm</a></div>`;
  }
}

function renderProduct(product) {
  const style = getStyle(product.category);
  const batch = product.batch;
  const isRecalled = batch?.status === 'recalled';
  const badges = product.badges || [];

  const html = `
    <nav class="breadcrumb container">
      <a href="/">Trang chủ</a> <span>/</span>
      <a href="/products.html">Sản phẩm</a> <span>/</span>
      <a href="/products.html?category=${encodeURIComponent(product.category)}">${product.category}</a> <span>/</span>
      <span class="current">${product.name}</span>
    </nav>

    <div class="product-detail-section">
      <div class="container">
        <div class="product-detail-grid">
          <div class="product-images">
            <div class="product-main-image">
              <div class="product-main-image__placeholder" style="background:${style.bg}">${style.emoji}</div>
            </div>
            <div class="product-thumbnails">
              <div class="product-thumbnail active" style="background:${style.bg}">${style.emoji}</div>
              <div class="product-thumbnail" style="background:linear-gradient(135deg,#f8f9fa,#e9ecef)">📦</div>
              <div class="product-thumbnail" style="background:linear-gradient(135deg,#f0fdf4,#dcfce7)">🏅</div>
            </div>
          </div>

          <div class="product-info">
            ${renderRecallBanner(batch)}

            <div class="product-info__badges">
              ${badges.map(b => getBadgeHtml(b)).join('')}
              ${batch ? renderBatchStatus(batch) : ''}
            </div>

            <h1 class="product-info__name">${product.name}</h1>
            <div class="product-info__producer">🏭 ${product.producer_name || '—'}</div>
            <div class="product-info__locality">📍 ${product.locality || '—'}</div>

            <div class="product-info__price-row">
              <span class="product-info__price">${formatVND(product.price)}</span>
              <span class="product-info__price-unit">/ ${product.unit || 'sản phẩm'}</span>
            </div>

            <p class="product-info__desc">${product.description || ''}</p>

            ${batch ? `
              <div class="batch-info-box">
                <div class="batch-info-box__header">
                  <span class="batch-info-box__title">Thông tin lô hàng</span>
                  ${renderBatchStatus(batch)}
                </div>
                <dl class="batch-info-rows">
                  <dt>Mã lô</dt><dd>${batch.batch_code}</dd>
                  <dt>Ngày thu hoạch</dt><dd>${formatDate(batch.harvest_date)}</dd>
                  <dt>Ngày sản xuất</dt><dd>${formatDate(batch.production_date)}</dd>
                  <dt>Hạn sử dụng</dt><dd>${formatDate(batch.expiry_date)}</dd>
                  <dt>Nơi sản xuất</dt><dd>${batch.location || '—'}</dd>
                </dl>
              </div>
            ` : ''}

            ${batch?.certifications ? renderCertMiniList(batch.certifications) : ''}

            ${!isRecalled ? `
              <div class="qty-picker">
                <button class="qty-picker__btn" onclick="changeQty(-1)">−</button>
                <input class="qty-picker__input" id="qty-input" type="number" value="1" min="1" max="99" onchange="setQty(this.value)">
                <button class="qty-picker__btn" onclick="changeQty(1)">+</button>
              </div>
            ` : ''}

            <div class="product-actions">
              ${!isRecalled ? `
                <button id="add-to-cart-btn" onclick="addToCart()" class="btn btn-primary btn-lg">
                  🛒 Thêm vào giỏ hàng
                </button>
              ` : `
                <button class="btn btn-danger btn-lg" disabled>⛔ Không thể mua — Lô hàng đã thu hồi</button>
              `}
              <div class="product-actions-row">
                ${batch ? `<a href="/traceability.html?batch=${batch.batch_code}" class="btn btn-outline">🔍 Xem truy xuất nguồn gốc</a>` : ''}
                ${badges.length > 0 ? `<button onclick="showCertInfo()" class="btn btn-ghost">🏅 Xem chứng nhận</button>` : ''}
              </div>
            </div>
          </div>
        </div>

        ${product.related && product.related.length > 0 ? `
          <div class="related-section">
            <h2 class="section-title" style="font-size:var(--text-2xl);margin-bottom:0">Sản phẩm liên quan</h2>
            <div class="related-grid">${renderRelated(product.related)}</div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  document.getElementById('product-content').innerHTML = html;
}

function changeQty(delta) {
  currentQty = Math.max(1, Math.min(99, currentQty + delta));
  const input = document.getElementById('qty-input');
  if (input) input.value = currentQty;
}

function setQty(val) {
  currentQty = Math.max(1, Math.min(99, parseInt(val) || 1));
}

function addToCart() {
  if (!currentProduct) return;
  const style = getStyle(currentProduct.category);
  cart.addToCart({
    id: currentProduct.id,
    slug: currentProduct.slug,
    name: currentProduct.name,
    price: currentProduct.price,
    unit: currentProduct.unit,
    batch_code: currentProduct.batch?.batch_code,
    batch_status: currentProduct.batch?.status,
    emoji: style.emoji,
  }, currentQty);
}

function showCertInfo() {
  const batch = currentProduct?.batch;
  if (!batch?.certifications?.length) return;
  const list = batch.certifications.map(c => `• ${c.name} — ${c.issuer} (${c.number})`).join('\n');
  alert('Chứng nhận sản phẩm:\n\n' + list);
}

document.addEventListener('DOMContentLoaded', () => {
  loadProduct();
  const hamburger = document.querySelector('.navbar__hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
});
