const db = require('../config/db');

function generateOrderCode() {
  const date = new Date();
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `GT${ymd}${rand}`;
}

const orderController = {
  /**
   * Tạo đơn hàng mới
   */
  create(req, res) {
    try {
      const {
        customer_name, customer_phone, customer_email,
        customer_address, customer_note,
        items, subtotal, shipping_fee, total,
        payment_method, delivery_method
      } = req.body;

      if (!customer_name || !customer_phone || !customer_address || !items || !total) {
        return res.status(400).json({ error: 'Thiếu thông tin bắt buộc để tạo đơn hàng.' });
      }

      // Kiểm tra không có sản phẩm đã thu hồi trong giỏ hàng
      const parsedItems = typeof items === 'string' ? JSON.parse(items) : items;
      for (const item of parsedItems) {
        if (item.batch_code) {
          const batch = db.prepare('SELECT status FROM batches WHERE batch_code = ?').get(item.batch_code);
          if (batch && batch.status === 'recalled') {
            return res.status(400).json({
              error: `Sản phẩm "${item.name}" thuộc lô hàng đã bị thu hồi. Không thể đặt hàng.`
            });
          }
        }
      }

      const order_code = generateOrderCode();

      db.prepare(`
        INSERT INTO orders (
          order_code, customer_name, customer_phone, customer_email,
          customer_address, customer_note, items, subtotal, shipping_fee, total,
          payment_method, delivery_method, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received')
      `).run(
        order_code, customer_name, customer_phone, customer_email || null,
        customer_address, customer_note || null,
        JSON.stringify(parsedItems), subtotal, shipping_fee || 30000, total,
        payment_method || 'cod', delivery_method || 'standard'
      );

      res.status(201).json({
        success: true,
        data: { order_code, message: 'Đặt hàng thành công! Cảm ơn bạn đã tin tưởng Green Trace.' }
      });
    } catch (err) {
      console.error('create order error:', err);
      res.status(500).json({ error: 'Không thể tạo đơn hàng. Vui lòng thử lại.' });
    }
  },

  /**
   * Lấy thông tin đơn hàng theo mã
   */
  getByCode(req, res) {
    try {
      const { orderCode } = req.params;
      const order = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(orderCode);

      if (!order) {
        return res.status(404).json({ error: 'Không tìm thấy đơn hàng với mã này.' });
      }

      order.items = JSON.parse(order.items || '[]');
      res.json({ success: true, data: order });
    } catch (err) {
      res.status(500).json({ error: 'Không thể tải thông tin đơn hàng.' });
    }
  },

  /**
   * Admin: lấy tất cả đơn hàng
   */
  getAll(req, res) {
    try {
      const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
      const formatted = orders.map(o => ({ ...o, items: JSON.parse(o.items || '[]') }));
      res.json({ success: true, data: formatted });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi tải danh sách đơn hàng.' });
    }
  },

  /**
   * Admin: cập nhật trạng thái đơn hàng
   */
  updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const validStatuses = ['received', 'preparing', 'shipping', 'delivered', 'cancelled'];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Trạng thái đơn hàng không hợp lệ.' });
      }

      db.prepare(`
        UPDATE orders SET status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?
      `).run(status, id);

      res.json({ success: true, message: 'Cập nhật trạng thái đơn hàng thành công.' });
    } catch (err) {
      res.status(500).json({ error: 'Không thể cập nhật trạng thái.' });
    }
  },
};

module.exports = orderController;
