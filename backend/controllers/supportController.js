const db = require('../config/db');

const supportController = {
  create(req, res) {
    try {
      const { order_code, product_name, reason, content, customer_name, customer_contact, proof_images } = req.body;

      if (!customer_name || !customer_contact || !content) {
        return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin liên hệ và nội dung yêu cầu.' });
      }

      db.prepare(`
        INSERT INTO support_requests (order_code, product_name, reason, content, customer_name, customer_contact, proof_images, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'received')
      `).run(
        order_code || null, product_name || null, reason || null,
        content, customer_name, customer_contact,
        JSON.stringify(proof_images || [])
      );

      res.status(201).json({
        success: true,
        message: 'Yêu cầu hỗ trợ đã được ghi nhận. Chúng tôi sẽ liên hệ bạn trong vòng 24 giờ.'
      });
    } catch (err) {
      console.error('create support error:', err);
      res.status(500).json({ error: 'Không thể gửi yêu cầu hỗ trợ.' });
    }
  },

  getAll(req, res) {
    try {
      const requests = db.prepare('SELECT * FROM support_requests ORDER BY created_at DESC').all();
      const formatted = requests.map(r => ({ ...r, proof_images: JSON.parse(r.proof_images || '[]') }));
      res.json({ success: true, data: formatted });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi tải danh sách yêu cầu hỗ trợ.' });
    }
  },

  updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const validStatuses = ['received', 'processing', 'completed'];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
      }

      db.prepare(`
        UPDATE support_requests SET status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?
      `).run(status, id);

      res.json({ success: true, message: 'Cập nhật trạng thái thành công.' });
    } catch (err) {
      res.status(500).json({ error: 'Không thể cập nhật trạng thái.' });
    }
  },
};

module.exports = supportController;
