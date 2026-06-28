/**
 * Green Trace — Traceability page JS
 */

let currentBatch = null;

function getStatusConfig(status) {
  const cfg = {
    verified: { icon: '✅', text: 'ĐÃ XÁC MINH', cls: 'verified', color: 'var(--color-verified)' },
    recalled: { icon: '⛔', text: 'ĐÃ THU HỒI', cls: 'recalled', color: 'var(--color-warning)' },
    pending: { icon: '⌛', text: 'ĐANG CHỜ XÁC MINH', cls: 'pending', color: 'var(--color-accent-warm)' },
    expired: { icon: '⏰', text: 'ĐÃ HẾT HẠN', cls: 'expired', color: 'var(--color-text-muted)' },
  };
  return cfg[status] || cfg.pending;
}

function renderRecallTopAlert(batch) {
  if (batch.status !== 'recalled') return '';
  return `
    <div class="recall-top-alert">
      <div class="container recall-top-alert__inner">
        <span class="recall-top-alert__title">⚠ LÔ HÀNG NÀY ĐÃ BỊ THU HỒI — Vui lòng không sử dụng sản phẩm từ lô này</span>
        <a href="/support.html" class="btn btn-sm" style="background:#fff;color:var(--color-warning);font-weight:700;border:none">Liên hệ hỗ trợ →</a>
      </div>
    </div>
  `;
}

function renderTrustSummary(batch) {
  const sc = getStatusConfig(batch.status);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(window.location.href)}`;

  return `
    <div class="trust-summary ${sc.cls}">
      <div class="trust-summary__header">
        <div>
          <div class="trust-summary__status-row">
            <span class="trust-summary__status-icon">${sc.icon}</span>
            <span class="trust-summary__status-text" style="color:${sc.color}">${sc.text}</span>
          </div>
          <div class="trust-summary__product">${batch.product_name || 'Sản phẩm không xác định'}</div>
          <div class="trust-summary__batch-code">Mã lô: ${batch.batch_code}</div>
          <div class="trust-summary__meta">
            <div class="trust-summary__meta-item">🏭 <strong>${batch.producer_name || '—'}</strong></div>
            <div class="trust-summary__meta-item">📍 <strong>${batch.producer_location || '—'}</strong></div>
            ${batch.harvest_date ? `<div class="trust-summary__meta-item">🌿 Thu hoạch: <strong>${formatDate(batch.harvest_date)}</strong></div>` : ''}
            ${batch.expiry_date ? `<div class="trust-summary__meta-item">📅 HSD: <strong>${formatDate(batch.expiry_date)}</strong></div>` : ''}
          </div>
        </div>
        <div class="trust-summary__qr">
          <img src="${qrUrl}" alt="QR code lô ${batch.batch_code}" class="trust-summary__qr-img" width="120" height="120">
          <div class="trust-summary__qr-label">Quét để mở trang này</div>
        </div>
      </div>
      <div class="trust-summary__footer">
        <div class="trust-summary__verified-by">
          🔍 Được xác minh bởi <strong>Green Trace</strong>
          ${batch.hash_timestamp ? ` · ${formatDate(batch.hash_timestamp)}` : ''}
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
          ${batch.product_slug ? `<a href="/product-detail.html?slug=${batch.product_slug}" class="btn btn-outline btn-sm">← Về sản phẩm</a>` : ''}
          ${batch.status === 'recalled' ? `<a href="/support.html" class="btn btn-danger btn-sm">Liên hệ hỗ trợ</a>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderBatchInfo(batch) {
  return `
    <div class="trace-section">
      <div class="trace-section__header">
        <div class="trace-section__icon">📋</div>
        <h2 class="trace-section__title">Thông tin lô hàng</h2>
      </div>
      <div class="trace-section__body">
        <table class="batch-detail-table">
          <tr><th>Mã lô hàng</th><td><code style="font-family:monospace;background:var(--color-bg);padding:2px 8px;border-radius:4px;font-size:var(--text-sm)">${batch.batch_code}</code></td></tr>
          <tr><th>Sản phẩm</th><td>${batch.product_name || '—'}</td></tr>
          <tr><th>Nhà sản xuất</th><td>${batch.producer_name || '—'}</td></tr>
          <tr><th>Địa điểm sản xuất</th><td>${batch.location || '—'}</td></tr>
          <tr><th>Ngày thu hoạch</th><td>${formatDate(batch.harvest_date)}</td></tr>
          <tr><th>Ngày sản xuất</th><td>${formatDate(batch.production_date)}</td></tr>
          <tr><th>Hạn sử dụng</th><td>${formatDate(batch.expiry_date)}</td></tr>
          <tr><th>Số lượng lô</th><td>${batch.quantity ? batch.quantity + ' ' + (batch.unit || '') : '—'}</td></tr>
          <tr><th>Trạng thái</th><td>${getBatchStatusBadge(batch.status)}</td></tr>
          ${batch.recall_date ? `<tr><th>Ngày thu hồi</th><td style="color:var(--color-warning);font-weight:600">${formatDate(batch.recall_date)}</td></tr>` : ''}
        </table>
      </div>
    </div>
  `;
}

function renderTimeline(batch) {
  const timeline = batch.timeline || [];
  if (timeline.length === 0) return '';

  const items = timeline.map(item => {
    const dotClass = item.status === 'done' ? 'done' : item.status === 'issue' ? 'issue' : item.status === 'recalled' ? 'recalled' : 'pending-dot';
    return `
      <div class="trace-timeline-item">
        <div class="trace-timeline-dot ${dotClass}">${item.icon || '●'}</div>
        <div class="trace-timeline-content">
          <div class="trace-timeline-date">${item.date}</div>
          <div class="trace-timeline-title">${item.title}</div>
          <div class="trace-timeline-desc">${item.description}</div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="trace-section">
      <div class="trace-section__header">
        <div class="trace-section__icon">🗺</div>
        <h2 class="trace-section__title">Hành trình lô hàng</h2>
      </div>
      <div class="trace-section__body">
        <div class="trace-timeline">${items}</div>
      </div>
    </div>
  `;
}

function renderCertifications(batch) {
  const certs = batch.certifications || [];
  if (certs.length === 0) return '';

  const cards = certs.map(c => {
    const statusCls = c.status === 'valid' ? 'badge-verified' : c.status === 'expired' ? 'badge-expired' : 'badge-pending';
    const statusText = c.status === 'valid' ? '✓ Còn hiệu lực' : c.status === 'expired' ? 'Hết hạn' : 'Chưa xác định';
    return `
      <div class="cert-card">
        <div class="cert-card__header">
          <div class="cert-card__name">${c.name}</div>
          <span class="badge ${statusCls}">${statusText}</span>
        </div>
        <dl class="cert-card__rows">
          <dt>Số chứng nhận</dt><dd>${c.number || '—'}</dd>
          <dt>Đơn vị cấp</dt><dd>${c.issuer || '—'}</dd>
          <dt>Hiệu lực</dt><dd>${formatDate(c.valid_from)} – ${formatDate(c.valid_to)}</dd>
        </dl>
        ${c.download_url && c.download_url !== '#' ? `<a href="${c.download_url}" class="cert-card__download">📄 Tải tài liệu gốc</a>` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="trace-section">
      <div class="trace-section__header">
        <div class="trace-section__icon">🏅</div>
        <h2 class="trace-section__title">Chứng nhận & Giấy phép</h2>
      </div>
      <div class="trace-section__body">
        <div class="cert-grid">${cards}</div>
      </div>
    </div>
  `;
}

function renderLabRecords(batch) {
  const labs = batch.lab_records || [];
  if (labs.length === 0) return '';

  const cards = labs.map(l => {
    const resCls = l.status === 'passed' ? 'passed' : 'failed';
    const resText = l.status === 'passed' ? '✓ Đạt' : '✗ Không đạt';
    return `
      <div class="cert-card">
        <div class="cert-card__header">
          <div class="cert-card__name">${l.name}</div>
          <span class="lab-result-badge ${resCls}">${resText}</span>
        </div>
        <dl class="cert-card__rows">
          <dt>Đơn vị kiểm nghiệm</dt><dd>${l.lab || '—'}</dd>
          <dt>Ngày kiểm nghiệm</dt><dd>${l.date || '—'}</dd>
          <dt>Kết quả</dt><dd>${l.result || '—'}</dd>
          <dt>Mã phiếu</dt><dd>${l.certificate || '—'}</dd>
        </dl>
      </div>
    `;
  }).join('');

  return `
    <div class="trace-section">
      <div class="trace-section__header">
        <div class="trace-section__icon">🔬</div>
        <h2 class="trace-section__title">Kết quả kiểm nghiệm</h2>
      </div>
      <div class="trace-section__body">
        <div class="cert-grid">${cards}</div>
      </div>
    </div>
  `;
}

function renderDigitalFingerprint(batch) {
  const integrityOk = batch.hash_integrity !== false;
  return `
    <div class="fingerprint-section">
      <h2 class="fingerprint-section__title">🔍 Dấu vân tay số (Digital Fingerprint)</h2>
      <p class="fingerprint-section__subtitle">Mã băm SHA-256 được tạo ra từ toàn bộ dữ liệu lô hàng tại thời điểm xác minh. Nếu bất kỳ thông tin nào bị thay đổi sau đó, mã băm sẽ không khớp và sẽ hiện cảnh báo.</p>

      <div class="hash-display">
        <div class="hash-label">SHA-256 Hash</div>
        <div class="hash-value">${batch.hash_sha256 || 'Chưa tạo hash'}</div>
      </div>

      <div class="hash-meta">
        <div class="hash-meta-item"><strong>Thời điểm tạo hash</strong>${batch.hash_timestamp ? new Date(batch.hash_timestamp).toLocaleString('vi-VN') : '—'}</div>
        <div class="hash-meta-item"><strong>Phiên bản</strong>v${batch.hash_version || '1.0'}</div>
        <div class="hash-meta-item"><strong>Thuật toán</strong>SHA-256</div>
      </div>

      <div class="fingerprint-integrity${integrityOk ? '' : ' warning'}">
        <div class="fingerprint-integrity__icon">${integrityOk ? '✅' : '⚠️'}</div>
        <div class="fingerprint-integrity__text">${integrityOk ? '✓ Dữ liệu toàn vẹn — Không phát hiện thay đổi' : '⚠ Không thể xác minh tính toàn vẹn dữ liệu'}</div>
      </div>

      <p class="fingerprint-explanation">
        Mỗi lô hàng được gán một mã băm SHA-256 duy nhất — được tính từ tất cả dữ liệu của lô (mã lô, ngày sản xuất, chứng nhận, kết quả kiểm nghiệm...) tại thời điểm xác minh. Bất kỳ sự thay đổi nào dù nhỏ đến thông tin lô hàng sau đó sẽ tạo ra mã băm khác, giúp phát hiện dữ liệu bị can thiệp.
      </p>
    </div>
  `;
}

function renderRecallDetail(batch) {
  if (batch.status !== 'recalled') return '';
  return `
    <div class="recall-detail-box">
      <div class="recall-detail-box__header">
        <div class="recall-detail-box__icon">🚫</div>
        <div class="recall-detail-box__title">Thông tin Thu hồi</div>
      </div>
      <p class="recall-detail-box__reason">${batch.recall_reason || 'Lô hàng bị thu hồi theo quyết định.'}</p>
      <div class="recall-detail-box__date">📅 Ngày ra quyết định thu hồi: <strong>${formatDate(batch.recall_date) || '—'}</strong></div>
      <div class="recall-detail-box__notice">⚠ Khuyến nghị: Không sử dụng sản phẩm từ lô hàng này. Nếu bạn đã mua, vui lòng liên hệ hỗ trợ để được hoàn tiền hoặc đổi sản phẩm.</div>
      <a href="/support.html" class="btn btn-danger">Liên hệ hỗ trợ ngay</a>
    </div>
  `;
}

async function loadBatch() {
  const batchCode = new URLSearchParams(window.location.search).get('batch');
  const container = document.getElementById('traceability-content');

  if (!batchCode) {
    container.innerHTML = `
      <div class="batch-not-found">
        <div style="font-size:3.5rem;margin-bottom:1rem">🔍</div>
        <h2>Không có mã lô</h2>
        <p style="color:var(--color-text-muted);margin:0.75rem 0 1.5rem">Vui lòng quét mã QR trên bao bì sản phẩm hoặc nhập mã lô bên dưới.</p>
        <div style="max-width:360px;margin:0 auto;display:flex;gap:0.75rem">
          <input id="batch-code-input" class="form-input" placeholder="VD: LOT-2024-MO-001">
          <button onclick="searchBatch()" class="btn btn-primary">Tra cứu</button>
        </div>
      </div>`;
    return;
  }

  container.innerHTML = `<div class="loading-state"><div class="spinner"></div><span>Đang xác minh lô hàng...</span></div>`;
  document.title = `Truy xuất ${batchCode} — Green Trace`;

  try {
    const batch = await api.batches.getByCode(batchCode);
    currentBatch = batch;
    renderBatchPage(batch);
  } catch (err) {
    container.innerHTML = `
      <div class="batch-not-found">
        <div style="font-size:3.5rem;margin-bottom:1rem">❓</div>
        <h2>Không tìm thấy lô hàng</h2>
        <p style="color:var(--color-text-muted);margin:0.75rem 0 1.5rem">Mã lô "<strong>${batchCode}</strong>" không tồn tại trong hệ thống.</p>
        <div style="max-width:360px;margin:0 auto;display:flex;gap:0.75rem;margin-bottom:1.5rem">
          <input id="batch-code-input" class="form-input" placeholder="Nhập mã lô khác..." value="${batchCode}">
          <button onclick="searchBatch()" class="btn btn-primary">Tra cứu</button>
        </div>
        <a href="/" class="btn btn-outline">← Về trang chủ</a>
      </div>`;
  }
}

function renderBatchPage(batch) {
  document.getElementById('recall-top-bar').innerHTML = renderRecallTopAlert(batch);

  const html = `
    <div class="container">
      <nav class="breadcrumb" style="margin-bottom:1.25rem">
        <a href="/">Trang chủ</a> <span>/</span>
        ${batch.product_slug ? `<a href="/product-detail.html?slug=${batch.product_slug}">${batch.product_name}</a> <span>/</span>` : ''}
        <span class="current">Truy xuất lô ${batch.batch_code}</span>
      </nav>

      ${renderTrustSummary(batch)}
      ${batch.status === 'recalled' ? renderRecallDetail(batch) : ''}
      ${renderBatchInfo(batch)}
      ${renderTimeline(batch)}
      ${renderCertifications(batch)}
      ${renderLabRecords(batch)}
      ${renderDigitalFingerprint(batch)}
    </div>
  `;

  document.getElementById('traceability-content').innerHTML = html;
}

function searchBatch() {
  const code = document.getElementById('batch-code-input')?.value.trim();
  if (!code) return;
  window.location.href = `/traceability.html?batch=${encodeURIComponent(code)}`;
}

document.addEventListener('DOMContentLoaded', () => {
  loadBatch();
  const hamburger = document.querySelector('.navbar__hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => nav.classList.toggle('open'));
  }
});
