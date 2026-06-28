const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../data/greentrace.db');

// Đảm bảo thư mục data tồn tại
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Bật WAL mode để hiệu năng tốt hơn
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Khởi tạo schema
db.exec(`
  CREATE TABLE IF NOT EXISTS producers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT,
    province TEXT,
    story TEXT,
    image TEXT,
    verified INTEGER DEFAULT 0,
    contact TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT,
    price INTEGER NOT NULL,
    unit TEXT DEFAULT 'hũ',
    description TEXT,
    image TEXT,
    locality TEXT,
    badges TEXT DEFAULT '[]',
    producer_id INTEGER,
    active_batch_id INTEGER,
    is_hidden INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (producer_id) REFERENCES producers(id)
  );

  CREATE TABLE IF NOT EXISTS batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    batch_code TEXT UNIQUE NOT NULL,
    product_id INTEGER,
    producer_id INTEGER,
    status TEXT DEFAULT 'pending',
    harvest_date TEXT,
    production_date TEXT,
    expiry_date TEXT,
    quantity INTEGER,
    unit TEXT DEFAULT 'kg',
    location TEXT,
    certifications TEXT DEFAULT '[]',
    lab_records TEXT DEFAULT '[]',
    timeline TEXT DEFAULT '[]',
    hash_sha256 TEXT,
    hash_timestamp TEXT,
    hash_version INTEGER DEFAULT 1,
    recall_reason TEXT,
    recall_date TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (producer_id) REFERENCES producers(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    customer_address TEXT NOT NULL,
    customer_note TEXT,
    items TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    shipping_fee INTEGER DEFAULT 30000,
    total INTEGER NOT NULL,
    payment_method TEXT DEFAULT 'cod',
    delivery_method TEXT DEFAULT 'standard',
    status TEXT DEFAULT 'received',
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS support_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT,
    product_name TEXT,
    reason TEXT,
    content TEXT,
    customer_name TEXT NOT NULL,
    customer_contact TEXT NOT NULL,
    proof_images TEXT DEFAULT '[]',
    status TEXT DEFAULT 'received',
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

module.exports = db;
