/**
 * Green Trace — Support page JS
 */

let uploadedImages = [];

function handleImageUpload(files) {
  const maxFiles = 3;
  const remaining = maxFiles - uploadedImages.length;
  const toAdd = Array.from(files).slice(0, remaining);

  toAdd.forEach(file => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = e => {
      uploadedImages.push({ name: file.name, dataUrl: e.target.result });
      renderPreviews();
    };
    reader.readAsDataURL(file);
  });

  if (files.length > remaining) {
    showToast(`Chỉ được tải tối đa ${maxFiles} ảnh`, 'warning');
  }
}

function renderPreviews() {
  const container = document.getElementById('upload-previews');
  if (!container) return;
  container.innerHTML = uploadedImages.map((img, i) => `
    <div class="upload-preview">
      <img src="${img.dataUrl}" alt="${img.name}" style="width:100%;height:100%;object-fit:cover">
      <button class="upload-preview__remove" onclick="removeImage(${i})">✕</button>
    </div>
  `).join('');

  const maxReached = uploadedImages.length >= 3;
  const uploadArea = document.getElementById('upload-area');
  if (uploadArea) uploadArea.style.display = maxReached ? 'none' : 'block';
}

function removeImage(index) {
  uploadedImages.splice(index, 1);
  renderPreviews();
}

async function submitSupport(e) {
  e.preventDefault();

  const reason = document.getElementById('reason')?.value;
  const content = document.getElementById('content')?.value.trim();
  const name = document.getElementById('customer_name')?.value.trim();
  const contact = document.getElementById('customer_contact')?.value.trim();

  if (!reason || reason === '') { showToast('Vui lòng chọn lý do liên hệ', 'error'); return; }
  if (!content || content.length < 10) { showToast('Vui lòng mô tả vấn đề chi tiết hơn (ít nhất 10 ký tự)', 'error'); return; }
  if (!name) { showToast('Vui lòng nhập họ tên', 'error'); return; }
  if (!contact) { showToast('Vui lòng nhập số điện thoại hoặc email', 'error'); return; }

  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = '⏳ Đang gửi...';

  const payload = {
    order_code: document.getElementById('order_code')?.value.trim() || null,
    product_name: document.getElementById('product_name')?.value.trim() || null,
    reason,
    content,
    customer_name: name,
    customer_contact: contact,
    proof_images: uploadedImages.map(img => img.name),
  };

  try {
    const result = await api.support.create(payload);
    showSuccess(result);
  } catch (err) {
    showToast('Gửi yêu cầu thất bại: ' + err.message, 'error');
    btn.disabled = false;
    btn.textContent = 'Gửi yêu cầu';
  }
}

function showSuccess(result) {
  const container = document.getElementById('support-form-container');
  const refCode = result.reference_code || `SR-${String(result.id).padStart(5, '0')}`;

  container.innerHTML = `
    <div class="support-success">
      <div class="success-check">✓</div>
      <h2 style="font-size:var(--text-2xl);font-weight:600;letter-spacing:-0.02em;margin-bottom:0.5rem">Yêu cầu đã được gửi!</h2>
      <p style="color:var(--color-text-muted);margin-bottom:1rem">Đội ngũ hỗ trợ của chúng tôi sẽ liên hệ với bạn trong vòng 24 giờ làm việc.</p>
      <div class="support-ref-code">${refCode}</div>
      <p style="color:var(--color-text-muted);font-size:var(--text-sm);margin-bottom:1.5rem">Đây là mã tham chiếu yêu cầu của bạn. Vui lòng lưu lại để tra cứu.</p>
      <div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap">
        <a href="/" class="btn btn-outline">← Về trang chủ</a>
        <a href="/products.html" class="btn btn-primary">Xem sản phẩm</a>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  // Pre-fill from URL params
  const params = new URLSearchParams(window.location.search);
  const orderCode = params.get('order');
  if (orderCode && document.getElementById('order_code')) {
    document.getElementById('order_code').value = orderCode;
  }

  // Upload area
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');

  uploadArea?.addEventListener('click', () => fileInput?.click());
  uploadArea?.addEventListener('dragover', e => { e.preventDefault(); uploadArea.style.borderColor = 'var(--color-secondary)'; });
  uploadArea?.addEventListener('dragleave', () => { uploadArea.style.borderColor = ''; });
  uploadArea?.addEventListener('drop', e => {
    e.preventDefault();
    uploadArea.style.borderColor = '';
    handleImageUpload(e.dataTransfer.files);
  });
  fileInput?.addEventListener('change', e => handleImageUpload(e.target.files));

  // Form submit
  document.getElementById('support-form')?.addEventListener('submit', submitSupport);

  // Mobile nav
  const hamburger = document.querySelector('.navbar__hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
});
