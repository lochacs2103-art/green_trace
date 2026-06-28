const db = require('../config/db');
const { generateBatchHash, generateTimestamp } = require('../utils/hash');

const batchController = {
  /**
   * Lấy thông tin lô hàng theo mã batch (public - cho trang truy xuất)
   */
  getByCode(req, res) {
    try {
      const { batchCode } = req.params;
      const batch = db.prepare(`
        SELECT b.*, p.name as product_name, p.slug as product_slug,
               p.image as product_image, p.category as product_category,
               pr.name as producer_name, pr.location as producer_location,
               pr.province as producer_province, pr.story as producer_story,
               pr.verified as producer_verified
        FROM batches b
        LEFT JOIN products p ON b.product_id = p.id
        LEFT JOIN producers pr ON b.producer_id = pr.id
        WHERE b.batch_code = ?
      `).get(batchCode);

      if (!batch) {
        return res.status(404).json({ error: 'Không tìm thấy lô hàng với mã này.' });
      }

      // Parse JSON fields
      batch.certifications = JSON.parse(batch.certifications || '[]');
      batch.lab_records = JSON.parse(batch.lab_records || '[]');
      batch.timeline = JSON.parse(batch.timeline || '[]');

      res.json({ success: true, data: batch });
    } catch (err) {
      console.error('getByCode error:', err);
      res.status(500).json({ error: 'Không thể tải thông tin lô hàng.' });
    }
  },

  /**
   * Admin: lấy tất cả lô hàng
   */
  getAll(req, res) {
    try {
      const batches = db.prepare(`
        SELECT b.*, p.name as product_name, pr.name as producer_name
        FROM batches b
        LEFT JOIN products p ON b.product_id = p.id
        LEFT JOIN producers pr ON b.producer_id = pr.id
        ORDER BY b.created_at DESC
      `).all();

      res.json({ success: true, data: batches });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi tải danh sách lô hàng.' });
    }
  },

  /**
   * Admin: tạo lô hàng mới
   */
  create(req, res) {
    try {
      const {
        batch_code, product_id, producer_id, status,
        harvest_date, production_date, expiry_date,
        quantity, unit, location,
        certifications, lab_records, timeline,
        recall_reason, recall_date
      } = req.body;

      if (!batch_code || !product_id) {
        return res.status(400).json({ error: 'Thiếu mã lô hàng hoặc sản phẩm.' });
      }

      const certStr = JSON.stringify(certifications || []);
      const labStr = JSON.stringify(lab_records || []);
      const timelineStr = JSON.stringify(timeline || []);

      const hash = generateBatchHash({
        batch_code, product_id, producer_id, status,
        harvest_date, production_date,
        timeline: timelineStr, certifications: certStr, lab_records: labStr
      });
      const timestamp = generateTimestamp();

      const result = db.prepare(`
        INSERT INTO batches (
          batch_code, product_id, producer_id, status,
          harvest_date, production_date, expiry_date,
          quantity, unit, location,
          certifications, lab_records, timeline,
          hash_sha256, hash_timestamp, hash_version,
          recall_reason, recall_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
      `).run(
        batch_code, product_id, producer_id, status || 'pending',
        harvest_date, production_date, expiry_date,
        quantity, unit || 'kg', location,
        certStr, labStr, timelineStr,
        hash, timestamp,
        recall_reason, recall_date
      );

      res.status(201).json({ success: true, data: { id: result.lastInsertRowid, hash, timestamp } });
    } catch (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: 'Mã lô hàng đã tồn tại.' });
      }
      console.error('create batch error:', err);
      res.status(500).json({ error: 'Không thể tạo lô hàng.' });
    }
  },

  /**
   * Admin: cập nhật lô hàng
   */
  update(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Nếu có thay đổi dữ liệu quan trọng, tái tạo hash
      const batch = db.prepare('SELECT * FROM batches WHERE id = ?').get(id);
      if (!batch) {
        return res.status(404).json({ error: 'Lô hàng không tồn tại.' });
      }

      const certStr = updates.certifications ? JSON.stringify(updates.certifications) : batch.certifications;
      const labStr = updates.lab_records ? JSON.stringify(updates.lab_records) : batch.lab_records;
      const timelineStr = updates.timeline ? JSON.stringify(updates.timeline) : batch.timeline;

      const newStatus = updates.status || batch.status;
      const newHash = generateBatchHash({
        batch_code: batch.batch_code,
        product_id: batch.product_id,
        producer_id: batch.producer_id,
        status: newStatus,
        harvest_date: updates.harvest_date || batch.harvest_date,
        production_date: updates.production_date || batch.production_date,
        timeline: timelineStr, certifications: certStr, lab_records: labStr
      });

      db.prepare(`
        UPDATE batches SET
          status = COALESCE(?, status),
          harvest_date = COALESCE(?, harvest_date),
          production_date = COALESCE(?, production_date),
          expiry_date = COALESCE(?, expiry_date),
          quantity = COALESCE(?, quantity),
          location = COALESCE(?, location),
          certifications = ?,
          lab_records = ?,
          timeline = ?,
          recall_reason = COALESCE(?, recall_reason),
          recall_date = COALESCE(?, recall_date),
          hash_sha256 = ?,
          hash_timestamp = ?,
          hash_version = hash_version + 1,
          updated_at = datetime('now', 'localtime')
        WHERE id = ?
      `).run(
        updates.status, updates.harvest_date, updates.production_date, updates.expiry_date,
        updates.quantity, updates.location,
        certStr, labStr, timelineStr,
        updates.recall_reason, updates.recall_date,
        newHash, generateTimestamp(), id
      );

      res.json({ success: true, message: 'Cập nhật lô hàng thành công.', hash: newHash });
    } catch (err) {
      console.error('update batch error:', err);
      res.status(500).json({ error: 'Không thể cập nhật lô hàng.' });
    }
  },
};

module.exports = batchController;
