const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { createSession, destroySession } = require('../middleware/auth');

const adminController = {
  login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
      }

      const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
      if (!user) {
        return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
      }

      const isValid = bcrypt.compareSync(password, user.password_hash);
      if (!isValid) {
        return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
      }

      const token = createSession(user.id, user.username);
      res.json({
        success: true,
        data: { token, username: user.username },
        message: 'Đăng nhập thành công.'
      });
    } catch (err) {
      console.error('login error:', err);
      res.status(500).json({ error: 'Lỗi đăng nhập.' });
    }
  },

  logout(req, res) {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      if (token) destroySession(token);
      res.json({ success: true, message: 'Đã đăng xuất.' });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi đăng xuất.' });
    }
  },

  getStats(req, res) {
    try {
      const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products WHERE is_hidden = 0').get().count;
      const newOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'received'").get().count;
      const pendingSupport = db.prepare("SELECT COUNT(*) as count FROM support_requests WHERE status != 'completed'").get().count;
      const pendingBatches = db.prepare("SELECT COUNT(*) as count FROM batches WHERE status = 'pending'").get().count;
      const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;

      res.json({
        success: true,
        data: { totalProducts, newOrders, pendingSupport, pendingBatches, totalOrders }
      });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi tải thống kê.' });
    }
  },

  getProducers(req, res) {
    try {
      const producers = db.prepare('SELECT * FROM producers ORDER BY id ASC').all();
      res.json({ success: true, data: producers });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi tải danh sách nhà sản xuất.' });
    }
  },
};

module.exports = adminController;
