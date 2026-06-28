require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'greentrace.db');
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Load schema
require('../config/db');

function genHash(data) {
  return crypto.createHash('sha256').update(JSON.stringify(data), 'utf8').digest('hex');
}

console.log('🌱 Bắt đầu khởi tạo dữ liệu mẫu Green Trace...\n');

// Xóa dữ liệu cũ
db.pragma('foreign_keys = OFF');
db.exec(`
  DELETE FROM support_requests;
  DELETE FROM orders;
  DELETE FROM products;
  DELETE FROM batches;
  DELETE FROM producers;
  DELETE FROM admin_users;
  DELETE FROM sqlite_sequence;
`);
db.pragma('foreign_keys = ON');

// ── Admin user ──────────────────────────────────────────────────────────────
const passwordHash = bcrypt.hashSync('greentrace2024', 10);
db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run('admin', passwordHash);
console.log('✅ Tạo tài khoản admin: admin / greentrace2024');

// ── Producers ───────────────────────────────────────────────────────────────
const producers = [
  {
    name: 'HTX Mật ong Hoa Cà phê Ea Sol',
    location: 'Xã Ea Sol, Huyện Ea H\'leo, Đắk Lắk',
    province: 'Đắk Lắk',
    story: 'Hợp tác xã thành lập năm 2018 bởi 23 hộ nông dân trồng cà phê người Êđê. Vùng cà phê Ea Sol nổi tiếng với mùa hoa trắng tinh từ tháng 2-4 hằng năm, tạo nên loại mật ong hoa cà phê có hương vị độc đáo, không thể tìm thấy ở nơi nào khác. HTX đạt OCOP 4 sao năm 2022.',
    image: null,
    verified: 1,
    contact: '0262.386.xxxx'
  },
  {
    name: 'Hội Nông dân Huyện Phú Quốc',
    location: 'Xã Cửa Dương, TP. Phú Quốc, Kiên Giang',
    province: 'Kiên Giang',
    story: 'Vùng chè Tân Cương có lịch sử hơn 100 năm, nổi tiếng khắp cả nước. HTX quy tụ các hộ trồng chè truyền thống, áp dụng phương pháp hái chọn lọc búp 1 tôm 2 lá, chế biến bằng phương pháp sao tay truyền thống.',
    image: null,
    verified: 1,
    contact: '0208.374.xxxx'
  },
  {
    name: 'Hộ sản xuất Gạo Hữu cơ Điện Biên',
    location: 'Xã Mường Phăng, Huyện Điện Biên, Điện Biên',
    province: 'Điện Biên',
    story: 'Gia đình anh Lò Văn Hùng canh tác ruộng bậc thang theo phương pháp truyền thống của người Thái, không dùng phân bón hoá học và thuốc trừ sâu. Gạo Séng Cù Điện Biên có vị ngọt tự nhiên, dẻo thơm đặc trưng.',
    image: null,
    verified: 1,
    contact: '0215.382.xxxx'
  }
];

const producerIds = [];
for (const p of producers) {
  const r = db.prepare(`INSERT INTO producers (name, location, province, story, image, verified, contact) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(p.name, p.location, p.province, p.story, p.image, p.verified, p.contact);
  producerIds.push(r.lastInsertRowid);
}
console.log('✅ Tạo 3 nhà sản xuất mẫu');

// ── Batches (tạo trước để có ID) ─────────────────────────────────────────────
const timelineMo001 = [
  { date: '15/03/2024', title: 'Thu hoạch mật', description: 'Thùng đặt tại vườn cà phê mùa hoa, xã Ea Sol. Nhiệt độ môi trường đạt chuẩn, mật độ hoa phù hợp cho năng suất tối ưu. Người nuôi: Anh Y Bin Niê.', icon: 'harvest', status: 'done' },
  { date: '22/03/2024', title: 'HTX kiểm tra ban đầu', description: 'HTX Ea Sol xác nhận chất lượng ban đầu, lấy mẫu kiểm nghiệm nội bộ. Độ ẩm đo được: 18.5% (đạt chuẩn ≤20%). Màu sắc vàng hổ phách, mùi thơm đặc trưng hoa cà phê.', icon: 'check', status: 'done' },
  { date: '05/04/2024', title: 'Kiểm nghiệm độc lập', description: 'Mẫu gửi kiểm nghiệm tại Trung tâm Kỹ thuật Tiêu chuẩn Đo lường Chất lượng 2 (Quatest 2), TP. Hồ Chí Minh. Các chỉ tiêu kiểm tra: HMF, đường khử, độ ẩm, dư lượng kháng sinh.', icon: 'lab', status: 'done' },
  { date: '18/04/2024', title: 'Đóng gói & niêm phong', description: 'Đóng hũ thuỷ tinh 380g, dán tem QR truy xuất cá nhân hóa theo lô, niêm phong nắp bằng màng co nhiệt. Môi trường đóng gói đạt tiêu chuẩn vệ sinh thực phẩm.', icon: 'package', status: 'done' },
  { date: '25/04/2024', title: 'Xác minh Green Trace', description: 'Đội kiểm định Green Trace xác minh toàn bộ hồ sơ lô hàng: kiểm tra chéo với kết quả lab, xác nhận hash dữ liệu, duyệt timeline và chứng nhận. Trạng thái chính thức: ĐÃ XÁC MINH.', icon: 'verified', status: 'done' },
  { date: '28/04/2024', title: 'Xuất kho vận chuyển', description: 'Lô hàng xuất kho, bàn giao đối tác vận chuyển J&T Express. Nhiệt độ bảo quản đảm bảo 20-25°C. Dự kiến đến kho trung chuyển Hà Nội: 01/05/2024.', icon: 'shipping', status: 'done' }
];

const certsMo001 = [
  { name: 'Chứng nhận OCOP 4 Sao', number: 'OCOP-DL-2022-147', issuer: 'UBND Tỉnh Đắk Lắk', issued_date: '15/08/2022', expiry_date: '14/08/2025', status: 'valid', file_url: null },
  { name: 'Giấy Chứng nhận Vệ sinh An toàn Thực phẩm', number: 'VSATP-ĐL-0234/2023', issuer: 'Chi cục ATVSTP Đắk Lắk', issued_date: '10/01/2023', expiry_date: '09/01/2026', status: 'valid', file_url: null }
];

const labsMo001 = [
  { name: 'Kiểm nghiệm chất lượng mật ong', lab: 'Quatest 2 – Trung tâm Kỹ thuật TCĐLCL 2', date: '12/04/2024', summary: 'HMF: 8.2 mg/kg (≤40 mg/kg ✓) | Độ ẩm: 18.5% (≤20% ✓) | Đường khử: 73.4% (≥65% ✓) | Kháng sinh: Không phát hiện ✓', result: 'pass', file_url: null }
];

const batchData001 = { batch_code: 'LOT-2024-MO-001', status: 'verified', harvest_date: '2024-03-15', production_date: '2024-04-18', timeline: JSON.stringify(timelineMo001), certifications: JSON.stringify(certsMo001), lab_records: JSON.stringify(labsMo001) };
const hash001 = genHash(batchData001);

const r001 = db.prepare(`INSERT INTO batches (batch_code, product_id, producer_id, status, harvest_date, production_date, expiry_date, quantity, unit, location, certifications, lab_records, timeline, hash_sha256, hash_timestamp, hash_version) VALUES (?, NULL, 1, 'verified', '2024-03-15', '2024-04-18', '2026-04-18', 500, 'hũ 380g', 'Xã Ea Sol, Đắk Lắk', ?, ?, ?, ?, ?, 1)`).run('LOT-2024-MO-001', JSON.stringify(certsMo001), JSON.stringify(labsMo001), JSON.stringify(timelineMo001), hash001, new Date().toISOString());

// Recalled batch
const timelineMo002 = [
  { date: '10/04/2024', title: 'Thu hoạch', description: 'Thu hoạch tại vùng rừng Tây Nguyên, huyện Krông Bông, Đắk Lắk.', icon: 'harvest', status: 'done' },
  { date: '18/04/2024', title: 'Đóng gói', description: 'Đóng chai thuỷ tinh 500ml, niêm phong tem nhãn.', icon: 'package', status: 'done' },
  { date: '10/06/2024', title: '⚠ Phát hiện vấn đề', description: 'Kiểm nghiệm định kỳ phát hiện hàm lượng HMF vượt ngưỡng cho phép. Lô hàng bị giữ lại chờ xử lý.', icon: 'warning', status: 'recalled' },
  { date: '12/06/2024', title: 'Quyết định thu hồi', description: 'Green Trace ra quyết định thu hồi toàn bộ lô LOT-2024-MO-002. Thông báo đến người tiêu dùng.', icon: 'recalled', status: 'recalled' }
];

const batchData002 = { batch_code: 'LOT-2024-MO-002', status: 'recalled', harvest_date: '2024-04-10', production_date: '2024-04-18', timeline: JSON.stringify(timelineMo002), certifications: '[]', lab_records: '[]' };
const hash002 = genHash(batchData002);

db.prepare(`INSERT INTO batches (batch_code, product_id, producer_id, status, harvest_date, production_date, expiry_date, quantity, unit, location, certifications, lab_records, timeline, hash_sha256, hash_timestamp, hash_version, recall_reason, recall_date) VALUES (?, NULL, 1, 'recalled', '2024-04-10', '2024-04-18', '2026-04-18', 300, 'chai 500ml', 'Huyện Krông Bông, Đắk Lắk', ?, ?, ?, ?, ?, 1, ?, ?)`).run('LOT-2024-MO-002', '[]', '[]', JSON.stringify(timelineMo002), hash002, new Date().toISOString(), 'Kết quả kiểm nghiệm ngày 10/06/2024 phát hiện hàm lượng HMF (Hydroxymethylfurfural) đạt 42 mg/kg, vượt mức cho phép theo TCVN 5267:2008 (≤40 mg/kg). Lô hàng được thu hồi để bảo vệ người tiêu dùng. Nếu đã mua, vui lòng không sử dụng và liên hệ hỗ trợ để được hoàn tiền.', '2024-06-12');

// New Additional Batch for Rice
const timelineGc003 = [
  { date: '01/05/2024', title: 'Gieo hạt', description: 'Gieo hạt giống Séng Cù Điện Biên.', icon: 'harvest', status: 'done' },
  { date: '15/08/2024', title: 'Thu hoạch', description: 'Thu hoạch lúa bằng phương pháp thủ công tại Mường Phăng.', icon: 'harvest', status: 'done' },
  { date: '20/08/2024', title: 'Đóng gói', description: 'Xát lúa, đóng gói túi hút chân không 2kg.', icon: 'package', status: 'done' }
];
const batchData003 = { batch_code: 'LOT-2024-GC-003', status: 'verified', harvest_date: '2024-08-15', production_date: '2024-08-20', timeline: JSON.stringify(timelineGc003), certifications: '[]', lab_records: '[]' };
const hash003 = genHash(batchData003);
db.prepare(`INSERT INTO batches (batch_code, product_id, producer_id, status, harvest_date, production_date, expiry_date, quantity, unit, location, certifications, lab_records, timeline, hash_sha256, hash_timestamp, hash_version) VALUES (?, NULL, 3, 'verified', '2024-08-15', '2024-08-20', '2025-08-20', 1000, 'túi 2kg', 'Mường Phăng, Điện Biên', ?, ?, ?, ?, ?, 1)`).run('LOT-2024-GC-003', '[]', '[]', JSON.stringify(timelineGc003), hash003, new Date().toISOString());

console.log('✅ Tạo 3 lô hàng mẫu (2 verified, 1 recalled)');

// ── Products ─────────────────────────────────────────────────────────────────
const products = [
  { name: 'Mật ong Hoa Cà phê Ea Sol', slug: 'mat-ong-hoa-ca-phe-ea-sol', category: 'Mật ong & Sản phẩm ong', price: 180000, unit: 'hũ 380g', description: 'Mật ong nguyên chất thu hoạch từ đàn ong nuôi giữa vườn cà phê Robusta mùa hoa tại Ea Sol, Đắk Lắk. Hương vị nhẹ nhàng, ngọt thanh đặc trưng của hoa cà phê, không pha trộn, không đun nóng. Màu vàng hổ phách, kết tinh tự nhiên theo mùa.', image: null, locality: 'Ea Sol, Đắk Lắk', badges: JSON.stringify(['OCOP 4 Sao', 'Kiểm nghiệm Lab', 'Truy xuất theo lô']), producer_id: 1, sort_order: 1 },
  { name: 'Mật ong Rừng Tây Nguyên', slug: 'mat-ong-rung-tay-nguyen', category: 'Mật ong & Sản phẩm ong', price: 220000, unit: 'chai 500ml', description: 'Mật ong rừng tự nhiên thu từ đàn ong hoang dã tại rừng Tây Nguyên. Hương vị đậm đà, phong phú từ nhiều loại hoa rừng. Màu sắc đặc trưng nâu đỏ.', image: null, locality: 'Krông Bông, Đắk Lắk', badges: JSON.stringify(['OCOP 3 Sao', 'Truy xuất theo lô']), producer_id: 1, sort_order: 2 },
  { name: 'Tổ hợp tác Trà Shan Tuyết Đồng Văn', slug: 'tra-shan-tuyet-dong-van', category: 'Trà & Thảo mộc', price: 145000, unit: 'túi 100g', description: 'Chè Shan Tuyết cổ thụ hái từ những cây chè trăm năm tuổi trên núi cao Hà Giang. Vị chát thanh, hậu ngọt, mùi thơm tự nhiên đặc biệt. Được hái thủ công bởi người Mông địa phương.', image: null, locality: 'Đồng Văn, Hà Giang', badges: JSON.stringify(['Organic', 'VietGAP', 'Kiểm nghiệm Lab']), producer_id: 2, sort_order: 3 },
  { name: 'Gạo Séng Cù Mường Khương', slug: 'gao-seng-cu-muong-khuong', category: 'Gạo & Ngũ cốc', price: 85000, unit: 'túi 2kg', description: 'Gạo Séng Cù đặc sản Lào Cai, canh tác bậc thang theo phương pháp truyền thống của người H\'Mông. Hạt gạo dẻo, thơm mùi pandan tự nhiên, vị ngọt. Không dùng phân bón hóa học.', image: null, locality: 'Mường Khương, Lào Cai', badges: JSON.stringify(['VietGAP', 'Organic', 'Truy xuất theo lô']), producer_id: 3, sort_order: 4 },
  { name: 'Gạo ST25 Sóc Trăng', slug: 'gao-st25-soc-trang', category: 'Gạo & Ngũ cốc', price: 95000, unit: 'túi 2kg', description: 'Gạo ST25 - "Gạo ngon nhất thế giới" năm 2019, sản xuất tại vùng nguyên liệu chuẩn Sóc Trăng. Hạt dài, trong, mềm dẻo khi nấu, hương thơm nhẹ tự nhiên.', image: null, locality: 'Mỹ Xuyên, Sóc Trăng', badges: JSON.stringify(['OCOP 5 Sao', 'VietGAP']), producer_id: 3, sort_order: 5 },
  { name: 'Cà phê Arabica Cầu Đất Đà Lạt', slug: 'ca-phe-arabica-cau-dat', category: 'Cà phê & Đồ uống', price: 165000, unit: 'túi 250g', description: 'Cà phê Arabica trồng tại Cầu Đất, độ cao 1.600m so với mực nước biển. Thu hoạch chín đỏ toàn bộ, chế biến theo phương pháp ướt. Vị chua thanh thanh, hương hoa quả tinh tế.', image: null, locality: 'Cầu Đất, Đà Lạt, Lâm Đồng', badges: JSON.stringify(['OCOP 4 Sao', 'Organic', 'Kiểm nghiệm Lab']), producer_id: 2, sort_order: 6 },
  { name: 'Tiêu Sọ Phú Quốc', slug: 'tieu-so-phu-quoc', category: 'Gia vị & Thực phẩm khô', price: 125000, unit: 'túi 100g', description: 'Tiêu sọ Phú Quốc - đặc sản nổi tiếng với hương vị thơm nồng đặc trưng. Được thu hái thủ công khi quả chín đỏ, phơi tự nhiên. Chỉ dẫn địa lý được bảo hộ.', image: null, locality: 'Phú Quốc, Kiên Giang', badges: JSON.stringify(['OCOP 5 Sao', 'Chỉ dẫn địa lý']), producer_id: 3, sort_order: 7 }
];

for (const p of products) {
  db.prepare(`INSERT INTO products (name, slug, category, price, unit, description, image, locality, badges, producer_id, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(p.name, p.slug, p.category, p.price, p.unit, p.description, p.image, p.locality, p.badges, p.producer_id, p.sort_order);
}

// Gán batch cho sản phẩm 1 và 2 và 4
db.prepare("UPDATE products SET active_batch_id = 1 WHERE slug = 'mat-ong-hoa-ca-phe-ea-sol'").run();
db.prepare("UPDATE products SET active_batch_id = 2 WHERE slug = 'mat-ong-rung-tay-nguyen'").run();
db.prepare("UPDATE products SET active_batch_id = 3 WHERE slug = 'gao-seng-cu-muong-khuong'").run();
// Cập nhật product_id trong batches
db.prepare("UPDATE batches SET product_id = 1 WHERE batch_code = 'LOT-2024-MO-001'").run();
db.prepare("UPDATE batches SET product_id = 2 WHERE batch_code = 'LOT-2024-MO-002'").run();
db.prepare("UPDATE batches SET product_id = 4 WHERE batch_code = 'LOT-2024-GC-003'").run();

console.log('✅ Tạo 7 sản phẩm mẫu');

// ── Sample order ─────────────────────────────────────────────────────────────
const sampleItems = JSON.stringify([{ id: 1, name: 'Mật ong Hoa Cà phê Ea Sol', unit: 'hũ 380g', price: 180000, quantity: 2, batch_code: 'LOT-2024-MO-001' }]);
db.prepare(`INSERT INTO orders (order_code, customer_name, customer_phone, customer_email, customer_address, items, subtotal, shipping_fee, total, payment_method, delivery_method, status) VALUES ('GT20240428001', 'Nguyễn Thị Lan', '0901234567', 'lan.nguyen@email.com', '123 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh', ?, 360000, 30000, 390000, 'cod', 'standard', 'preparing')`).run(sampleItems);

const sampleItems2 = JSON.stringify([{ id: 4, name: 'Gạo Séng Cù Mường Khương', unit: 'túi 2kg', price: 85000, quantity: 5, batch_code: 'LOT-2024-GC-003' }]);
db.prepare(`INSERT INTO orders (order_code, customer_name, customer_phone, customer_email, customer_address, items, subtotal, shipping_fee, total, payment_method, delivery_method, status) VALUES ('GT20240501002', 'Trần Văn Bình', '0912345678', 'binh.tran@email.com', '45 Lê Lợi, Quận Hải Châu, Đà Nẵng', ?, 425000, 40000, 465000, 'bank_transfer', 'express', 'received')`).run(sampleItems2);

// ── Sample support request ────────────────────────────────────────────────────
db.prepare(`INSERT INTO support_requests (order_code, product_name, reason, content, customer_name, customer_contact, proof_images, status) VALUES ('GT20240428001', 'Mật ong Hoa Cà phê Ea Sol', 'hang-khong-dung-mo-ta', 'Sản phẩm nhận được có màu sắc khác với hình ảnh trên website, nắp bị lỏng một bên. Mong được hỗ trợ đổi hàng.', 'Nguyễn Thị Lan', '0901234567', '[]', 'processing')`).run();

db.prepare(`INSERT INTO support_requests (order_code, product_name, reason, content, customer_name, customer_contact, proof_images, status) VALUES ('GT20240501002', 'Gạo Séng Cù Mường Khương', 'hang-hu-hong', 'Túi gạo bị rách trong quá trình vận chuyển, gạo đổ ra ngoài. Xin vui lòng gửi túi mới.', 'Trần Văn Bình', '0912345678', '[]', 'pending')`).run();

console.log('✅ Tạo 2 đơn hàng mẫu và 2 yêu cầu hỗ trợ mẫu');
console.log('\n🎉 Khởi tạo dữ liệu mẫu hoàn tất!\n');
console.log('📋 Thông tin đăng nhập admin:');
console.log('   URL: http://localhost:3000/admin');
console.log('   Username: admin');
console.log('   Password: greentrace2024\n');
console.log('🔗 QR truy xuất lô hàng:');
console.log('   Lô xác minh: http://localhost:3000/traceability.html?batch=LOT-2024-MO-001');
console.log('   Lô thu hồi:  http://localhost:3000/traceability.html?batch=LOT-2024-MO-002\n');

db.close();
