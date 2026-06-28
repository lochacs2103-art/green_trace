/**
 * Green Trace — Checkout page JS
 */

let selectedDelivery = 'standard';
let selectedPayment = 'cod';

function renderCheckoutItems(items) {
  const container = document.getElementById('summary-items');
  if (!container) return;
  container.innerHTML = items.map(item => `
    <div class="checkout-summary-item">
      <div class="checkout-summary-item__img">${item.emoji || '📦'}</div>
      <div class="checkout-summary-item__name">${item.product_name}<br><small style="font-weight:400;color:var(--color-text-muted)">${item.batch_code || ''}</small></div>
      <div class="checkout-summary-item__qty">×${item.quantity}</div>
      <div class="checkout-summary-item__price">${formatVND(item.price * item.quantity)}</div>
    </div>
  `).join('');
}

function updateTotals() {
  const items = cart.getCart();
  const subtotal = cart.getCartTotal();
  const shipping = selectedDelivery === 'express' ? 60000 : 30000;
  const total = subtotal + shipping;

  document.getElementById('summary-subtotal').textContent = formatVND(subtotal);
  document.getElementById('summary-shipping').textContent = formatVND(shipping);
  document.getElementById('summary-total').textContent = formatVND(total);
}

function initDeliveryOptions() {
  document.querySelectorAll('.delivery-option').forEach(el => {
    el.addEventListener('click', () => {
      selectedDelivery = el.dataset.value;
      document.querySelectorAll('.delivery-option').forEach(e => e.classList.remove('selected'));
      el.classList.add('selected');
      el.querySelector('input[type="radio"]').checked = true;
      updateTotals();
    });
  });
}

function initPaymentOptions() {
  document.querySelectorAll('.payment-option').forEach(el => {
    el.addEventListener('click', () => {
      selectedPayment = el.dataset.value;
      document.querySelectorAll('.payment-option').forEach(e => e.classList.remove('selected'));
      el.classList.add('selected');
      el.querySelector('input[type="radio"]').checked = true;
    });
  });
}

function validateForm() {
  const name = document.getElementById('customer_name')?.value.trim();
  const phone = document.getElementById('customer_phone')?.value.trim();
  const address = document.getElementById('customer_address')?.value.trim();

  if (!name) { showToast('Vui lòng nhập họ tên người nhận', 'error'); return false; }
  if (!phone || !/^[0-9]{9,11}$/.test(phone)) { showToast('Số điện thoại không hợp lệ', 'error'); return false; }
  if (!address) { showToast('Vui lòng nhập địa chỉ giao hàng', 'error'); return false; }
  return true;
}

async function placeOrder() {
  const items = cart.getCart();
  if (items.length === 0) {
    showToast('Giỏ hàng trống. Vui lòng thêm sản phẩm.', 'error');
    return;
  }

  if (!validateForm()) return;

  const btn = document.getElementById('place-order-btn');
  btn.disabled = true;
  btn.textContent = '⏳ Đang xử lý...';

  const subtotal = cart.getCartTotal();
  const shipping = selectedDelivery === 'express' ? 60000 : 30000;

  const payload = {
    customer_name: document.getElementById('customer_name').value.trim(),
    customer_phone: document.getElementById('customer_phone').value.trim(),
    customer_email: document.getElementById('customer_email')?.value.trim() || null,
    customer_address: document.getElementById('customer_address').value.trim(),
    customer_note: document.getElementById('customer_note')?.value.trim() || null,
    items: items.map(i => ({
      product_id: i.id,
      product_name: i.product_name,
      quantity: i.quantity,
      price: i.price,
      unit: i.unit,
      batch_code: i.batch_code,
      batch_status: i.batch_status,
    })),
    subtotal,
    shipping_fee: shipping,
    payment_method: selectedPayment,
    delivery_method: selectedDelivery,
  };

  try {
    const order = await api.orders.create(payload);
    cart.clearCart();
    window.location.href = `/order-confirmation.html?order=${order.order_code}`;
  } catch (err) {
    showToast('Đặt hàng thất bại: ' + err.message, 'error');
    btn.disabled = false;
    btn.textContent = 'Đặt hàng';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const items = cart.getCart();

  if (items.length === 0) {
    document.getElementById('checkout-content').innerHTML = `
      <div class="empty-state" style="padding:5rem 2rem">
        <div class="empty-state__icon">🛒</div>
        <div class="empty-state__title">Giỏ hàng trống</div>
        <div class="empty-state__text">Thêm sản phẩm vào giỏ hàng trước khi thanh toán.</div>
        <a href="/products.html" class="btn btn-primary" style="margin-top:1rem">Xem sản phẩm</a>
      </div>`;
    return;
  }

  renderCheckoutItems(items);
  updateTotals();
  initDeliveryOptions();
  initPaymentOptions();

  document.getElementById('place-order-btn')?.addEventListener('click', placeOrder);

  const hamburger = document.querySelector('.navbar__hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
});
