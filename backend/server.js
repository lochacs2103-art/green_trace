require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────

// Cho phép gọi API từ cùng domain, localhost, Cloudflare Tunnel, Render.
// Khi deploy frontend + backend chung 1 server thì API sẽ chạy cùng origin.
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5500',
      'http://127.0.0.1:5500',
    ];

    const isAllowed =
      allowedOrigins.includes(origin) ||
      origin.endsWith('.trycloudflare.com') ||
      origin.endsWith('.onrender.com');

    if (isAllowed) {
      return callback(null, true);
    }

    return callback(null, true);
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve frontend tĩnh
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));

// ─── Routes API ───────────────────────────────────────────────────────────────
app.use('/api/products', require('./routes/products'));
app.use('/api/batches', require('./routes/batches'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/support', require('./routes/support'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/auth', require('./routes/auth'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Green Trace API đang chạy.',
    timestamp: new Date().toISOString(),
  });
});

// Trang chủ
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Fallback cho frontend.
// Nếu request không phải /api thì trả về index.html.
// Nếu là /api nhưng không có route thì báo 404 JSON.
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({
      error: 'Endpoint không tồn tại.',
    });
  }

  return res.sendFile(path.join(frontendPath, 'index.html'));
});

// ─── Error handler ───────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  res.status(500).json({
    error: 'Lỗi server. Vui lòng thử lại sau.',
  });
});

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log(`🌿 Green Trace đang chạy trên port ${PORT}`);
  console.log(`🌐 Local: http://localhost:${PORT}`);
  console.log(`📦 Database: ${process.env.DB_PATH || './data/greentrace.db'}`);
  console.log('');
});