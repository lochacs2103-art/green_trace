const db = require('../config/db');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Đăng ký người dùng mới
exports.register = (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Thiếu username hoặc password.' });
  }

  try {
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      return res.status(400).json({ error: 'Username đã tồn tại.' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const result = db.prepare('INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)')
      .run(username, passwordHash, email || null);
    
    // Auto login
    const token = crypto.randomBytes(32).toString('hex'); // Đơn giản hóa JWT
    res.json({ message: 'Đăng ký thành công.', token, username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Đăng nhập người dùng
exports.login = (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Thiếu username hoặc password.' });
  }

  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Username hoặc password không đúng.' });
    }

    const token = crypto.randomBytes(32).toString('hex'); // Đơn giản hóa JWT
    res.json({ message: 'Đăng nhập thành công.', token, username: user.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
