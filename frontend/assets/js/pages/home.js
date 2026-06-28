/**
 * Green Trace — Home page JS
 */

const PRODUCT_COLORS = {
  'Mật ong & sản phẩm ong': { bg: 'linear-gradient(135deg, #fef3c7, #fcd34d)', emoji: '🍯' },
  'Trà & thảo mộc': { bg: 'linear-gradient(135deg, #d1fae5, #6ee7b7)', emoji: '🍵' },
  'Gạo & ngũ cốc': { bg: 'linear-gradient(135deg, #fef9c3, #fde68a)', emoji: '🌾' },
  'Rau củ sạch': { bg: 'linear-gradient(135deg, #dcfce7, #86efac)', emoji: '🥬' },
};

function getCategoryStyle(category) {
  return PRODUCT_COLORS[category] || { bg: 'linear-gradient(135deg, #f1f5f9, #cbd5e1)', emoji: '📦' };
}

function renderProductCard(product) {
  const isRecalled = product.batch_status === 'recalled';
  const style = getCategoryStyle(product.category);
  const badges = (product.badges || []).slice(0, 2);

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
        <a href="/product-detail.html?slug=${product.slug}" class="btn btn-outline btn-sm">Xem chi tiết</a>
        ${!isRecalled ? `<button onclick="quickAddToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})" class="btn btn-primary btn-sm">+ Giỏ</button>` : ''}
      </div>
    </div>
  `;
}

async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products-grid');
  if (!container) return;

  try {
    const products = await api.products.list({ sort: 'newest' });
    const featured = products.slice(0, 4);

    if (featured.length === 0) {
      container.innerHTML = '<p class="text-muted" style="grid-column:1/-1;text-align:center;color:var(--color-text-muted);padding:2rem">Chưa có sản phẩm nào.</p>';
      return;
    }

    container.innerHTML = featured.map(renderProductCard).join('');
  } catch (err) {
    container.innerHTML = `<div class="alert alert-warning" style="grid-column:1/-1"><span class="alert-icon">⚠</span><div>Không thể tải sản phẩm: ${err.message}</div></div>`;
  }
}

async function loadProducers() {
  const container = document.getElementById('producers-grid');
  if (!container) return;

  try {
    const producers = await api.get('/admin/producers').catch(() => null);
    // producers endpoint requires auth; show static if unavailable
    // We'll use the products call instead to get producer info
    const products = await api.products.list();
    const producerSet = {};
    products.forEach(p => {
      if (p.producer_name && !producerSet[p.producer_name]) {
        producerSet[p.producer_name] = {
          name: p.producer_name,
          location: p.producer_location,
        };
      }
    });

    const producerList = Object.values(producerSet).slice(0, 2);
    if (producerList.length < 2) {
      container.innerHTML = getStaticProducers();
      return;
    }

    container.innerHTML = producerList.map(p => `
      <div class="producer-card">
        <div class="producer-card__image">🏡</div>
        <div class="producer-card__body">
          <div class="producer-card__verified">✓ Đã xác minh</div>
          <div class="producer-card__name">${p.name}</div>
          <div class="producer-card__location">📍 ${p.location || '—'}</div>
          <div class="producer-card__story">Nhà sản xuất được xác minh bởi Green Trace. Cam kết sản xuất nông sản sạch, truy xuất nguồn gốc minh bạch từ trang trại đến bàn ăn.</div>
        </div>
      </div>
    `).join('');
  } catch {
    container.innerHTML = getStaticProducers();
  }
}

function getStaticProducers() {
  return `
    <div class="producer-card">
      <div class="producer-card__image">🐝</div>
      <div class="producer-card__body">
        <div class="producer-card__verified">✓ Đã xác minh</div>
        <div class="producer-card__name">HTX Mật ong Hoa Cà phê Ea Sol</div>
        <div class="producer-card__location">📍 Ea Sol, Ea H'leo, Đắk Lắk</div>
        <div class="producer-card__story">23 hộ gia đình người Ê Đê với hơn 400 đàn ong đặt giữa những vườn cà phê bạt ngàn. Mỗi mùa hoa cà phê, ong hút mật tạo nên hương thơm nhẹ, vị ngọt thanh rất riêng.</div>
      </div>
    </div>
    <div class="producer-card">
      <div class="producer-card__image">🌿</div>
      <div class="producer-card__body">
        <div class="producer-card__verified">✓ Đã xác minh</div>
        <div class="producer-card__name">HTX Chè xanh Tân Cương</div>
        <div class="producer-card__location">📍 Tân Cương, Thái Nguyên</div>
        <div class="producer-card__story">Vùng chè hơn 100 năm lịch sử, 45 hộ canh tác theo quy trình VietGAP. Búp chè hái tay, sao sấy thủ công giữ trọn hương vị truyền thống vùng Trung du Bắc bộ.</div>
      </div>
    </div>
  `;
}

function quickAddToCart(product) {
  const style = getCategoryStyle(product.category);
  cart.addToCart({
    ...product,
    emoji: style.emoji,
  }, 1);
}

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  loadFeaturedProducts();
  loadProducers();

  const hamburger = document.querySelector('.navbar__hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
  }
});
