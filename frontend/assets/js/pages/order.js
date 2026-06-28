/**
 * Green Trace — Order confirmation & tracking page JS
 */

const STATUS_LABELS = {
  pending: { label: 'Chờ xác nhận', idx: 0 },
  confirmed: { label: 'Đã xác nhận', idx: 1 },
  shipping: { label: 'Đang giao', idx: 2 },
  delivered: { label: 'Đã giao', idx: 3 },
  cancelled: { label: 'Đã huỷ', idx: -1 },
};

const STEP_ICONS = ['📋', '✅', '🚚', '🏠'];
const STEP_LABELS = ['Đặt hàng', 'Xác nhận', 'Đang giao', 'Đã giao'];

function renderStatusSteps(status) {
  const current = STATUS_LABELS[status] || STATUS_LABELS.pending;
  return STEP_ICONS.map((icon, i) => {
    let cls = '';
    if (i < current.idx) cls = 'done';
    else if (i === current.idx) cls = 'current';
    return `
      <div class="status-step ${cls}">
        <div class="status-step__dot">${i <= current.idx ? icon : ''}</div>
        <div class="status-step__label">${STEP_LABELS[i]}</div>
      </div>
    `;
  }).join('');
}

function renderOrderItems(items) {
  return items.map(item => `
    <div class="order-item-row">
      <div class="order-item__img">${item.emoji || '📦'}</div>
      <div class="order-item__name">
        ${item.product_name}
        ${item.batch_code ? `<br><small style="font-family:monospace;color:var(--color-text-muted)">${item.batch_code}</small>` : ''}
      </div>
      <div class="order-item__qty">×${item.quantity}</div>
      <div class="order-item__price">${formatVND(item.price * item.quantity)}</div>
    </div>
  `).join('');
}

const PAYMENT_LABELS = { cod: 'Thanh toán khi nhận hàng (COD)', transfer: 'Chuyển khoản ngân hàng', momo: 'Ví MoMo' };
const DELIVERY_LABELS = { standard: 'Tiêu chuẩn (3–5 ngày)', express: 'Hoả tốc (1–2 ngày)' };

async function loadOrder() {
  const orderCode = new URLSearchParams(window.location.search).get('order');
  const container = document.getElementById('order-content');

  if (!orderCode) {
    renderTrackForm(container);
    return;
  }

  document.title = `Đơn hàng ${orderCode} — Green Trace`;
  container.innerHTML = `<div class="loading-state"><div class="spinner"></div><span>Đang tải đơn hàng...</span></div>`;

  try {
    const order = await api.orders.track(orderCode);
    renderOrder(order, container);
  } catch (err) {
    container.innerHTML = `
      <div class="track-form">
        <div class="text-center" style="text-align:center;margin-bottom:1.5rem">
          <div style="font-size:2.5rem;margin-bottom:0.75rem">❌</div>
          <h2 style="font-size:var(--text-xl)">Không tìm thấy đơn hàng</h2>
          <p style="color:var(--color-text-muted);margin-top:0.5rem">Mã "<strong>${orderCode}</strong>" không tồn tại.</p>
        </div>
        <div class="form-group">
          <input class="form-input" id="track-input" placeholder="Nhập mã đơn hàng..." value="${orderCode}">
        </div>
        <button onclick="trackOrder()" class="btn btn-primary" style="width:100%">Theo dõi đơn hàng</button>
      </div>`;
  }
}

function renderOrder(order, container) {
  const items = order.items || [];
  const isSuccess = new URLSearchParams(window.location.search).get('order') &&
    !new URLSearchParams(window.location.search).get('track');

  const html = `
    <div class="order-success-banner">
      <div class="success-check">✓</div>
      <h1 style="font-size:var(--text-3xl);font-weight:600;letter-spacing:-0.03em;margin-bottom:0.5rem">
        ${isSuccess ? 'Đặt hàng thành công!' : 'Thông tin đơn hàng'}
      </h1>
      <p style="color:var(--color-text-muted)">Cảm ơn bạn đã tin tưởng lựa chọn Green Trace 🌿</p>

      <div class="order-code-display" onclick="copyOrderCode('${order.order_code}')" title="Nhấp để sao chép">
        <span class="order-code-display__code">${order.order_code}</span>
        <span class="order-code-display__copy">📋 Sao chép</span>
      </div>
    </div>

    <div class="order-status-track">
      <h2 class="order-status-track__title">Trạng thái đơn hàng</h2>
      <div class="status-steps">${renderStatusSteps(order.status)}</div>
    </div>

    <div class="order-cards">
      <div class="order-card">
        <div class="order-card__header">📦 Sản phẩm đã đặt</div>
        <div class="order-card__body">
          ${renderOrderItems(items)}
          <div style="padding-top:1rem;border-top:1px solid var(--color-border);margin-top:0.5rem">
            <div style="display:flex;justify-content:space-between;font-size:var(--text-sm);margin-bottom:0.375rem">
              <span style="color:var(--color-text-muted)">Tạm tính:</span>
              <span>${formatVND(order.subtotal)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:var(--text-sm);margin-bottom:0.75rem">
              <span style="color:var(--color-text-muted)">Phí vận chuyển:</span>
              <span>${formatVND(order.shipping_fee)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:var(--text-lg);font-weight:600">
              <span>Tổng cộng:</span>
              <span style="color:var(--color-primary)">${formatVND(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="order-card">
        <div class="order-card__header">👤 Thông tin giao hàng</div>
        <div class="order-card__body">
          <dl class="order-meta-rows">
            <dt>Người nhận</dt><dd>${order.customer_name}</dd>
            <dt>Số điện thoại</dt><dd>${order.customer_phone}</dd>
            ${order.customer_email ? `<dt>Email</dt><dd>${order.customer_email}</dd>` : ''}
            <dt>Địa chỉ</dt><dd>${order.customer_address}</dd>
            ${order.customer_note ? `<dt>Ghi chú</dt><dd>${order.customer_note}</dd>` : ''}
            <dt>Thanh toán</dt><dd>${PAYMENT_LABELS[order.payment_method] || order.payment_method}</dd>
            <dt>Vận chuyển</dt><dd>${DELIVERY_LABELS[order.delivery_method] || order.delivery_method}</dd>
            <dt>Ngày đặt</dt><dd>${formatDate(order.created_at)}</dd>
          </dl>
        </div>
      </div>
    </div>

    <div class="order-actions">
      <a href="/products.html" class="btn btn-outline">← Tiếp tục mua sắm</a>
      <a href="/support.html" class="btn btn-ghost">🆘 Yêu cầu hỗ trợ</a>
    </div>
  `;

  container.innerHTML = html;
}

function renderTrackForm(container) {
  container.innerHTML = `
    <div style="max-width:520px;margin:0 auto;text-align:center;padding:3rem 0">
      <div style="font-size:3rem;margin-bottom:1rem">📦</div>
      <h1 style="font-size:var(--text-3xl);font-weight:600;letter-spacing:-0.03em;margin-bottom:0.5rem">Theo dõi đơn hàng</h1>
      <p style="color:var(--color-text-muted);margin-bottom:2rem">Nhập mã đơn hàng để xem trạng thái giao hàng</p>
      <div class="track-form">
        <div class="form-group">
          <label class="form-label">Mã đơn hàng</label>
          <input class="form-input" id="track-input" placeholder="VD: GT-240601-0001" style="font-family:monospace;font-size:var(--text-lg);text-align:center">
        </div>
        <button onclick="trackOrder()" class="btn btn-primary" style="width:100%;font-size:var(--text-base)">Theo dõi</button>
      </div>
    </div>
  `;
}

function trackOrder() {
  const code = document.getElementById('track-input')?.value.trim();
  if (!code) { showToast('Vui lòng nhập mã đơn hàng', 'error'); return; }
  window.location.href = `/order-confirmation.html?track=1&order=${encodeURIComponent(code)}`;
}

function copyOrderCode(code) {
  navigator.clipboard?.writeText(code).then(() => showToast('Đã sao chép mã đơn hàng', 'success'));
}

document.addEventListener('DOMContentLoaded', () => {
  loadOrder();
  const hamburger = document.querySelector('.navbar__hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
});
