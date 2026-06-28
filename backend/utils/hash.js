const crypto = require('crypto');

/**
 * Tạo SHA-256 hash từ dữ liệu lô hàng
 * @param {Object} batchData - Dữ liệu lô hàng cần hash
 * @returns {string} - Chuỗi hex SHA-256
 */
function generateBatchHash(batchData) {
  const payload = JSON.stringify({
    batch_code: batchData.batch_code,
    product_id: batchData.product_id,
    producer_id: batchData.producer_id,
    status: batchData.status,
    harvest_date: batchData.harvest_date,
    production_date: batchData.production_date,
    timeline: batchData.timeline,
    certifications: batchData.certifications,
    lab_records: batchData.lab_records,
  });

  return crypto.createHash('sha256').update(payload, 'utf8').digest('hex');
}

/**
 * Tạo timestamp chuẩn ISO
 */
function generateTimestamp() {
  return new Date().toISOString();
}

/**
 * Xác minh tính toàn vẹn dữ liệu
 */
function verifyIntegrity(batchData, storedHash) {
  const currentHash = generateBatchHash(batchData);
  return {
    isValid: currentHash === storedHash,
    currentHash,
    storedHash,
  };
}

module.exports = { generateBatchHash, generateTimestamp, verifyIntegrity };
