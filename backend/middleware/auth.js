// Token store đơn giản trong memory (MVP không cần Redis)
const activeSessions = new Map();

/**
 * Tạo session token
 */
function createSession(userId, username) {
  const token = require('crypto').randomBytes(32).toString('hex');
  activeSessions.set(token, {
    userId,
    username,
    createdAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 giờ
  });
  return token;
}

/**
 * Middleware xác thực admin
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Cần đăng nhập để thực hiện thao tác này.' });
  }

  const session = activeSessions.get(token);
  if (!session) {
    return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
  }

  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
  }

  req.admin = session;
  next();
}

/**
 * Xóa session (đăng xuất)
 */
function destroySession(token) {
  return activeSessions.delete(token);
}

module.exports = { createSession, requireAuth, destroySession };
