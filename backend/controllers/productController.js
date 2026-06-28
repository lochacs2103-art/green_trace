const db = require('../config/db');

const productController = {
  /**
   * Lấy danh sách sản phẩm (có filter, search, sort)
   */
  getAll(req, res) {
    try {
      const { category, badge, search, sort = 'default', limit = 50 } = req.query;

      let query = `
        SELECT p.*, pr.name as producer_name, pr.location as producer_location,
               b.status as batch_status, b.batch_code as active_batch_code
        FROM products p
        LEFT JOIN producers pr ON p.producer_id = pr.id
        LEFT JOIN batches b ON p.active_batch_id = b.id
        WHERE p.is_hidden = 0
      `;
      const params = [];

      if (category) {
        query += ` AND p.category = ?`;
        params.push(category);
      }

      if (search) {
        query += ` AND (p.name LIKE ? OR p.locality LIKE ? OR pr.name LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      if (badge) {
        query += ` AND p.badges LIKE ?`;
        params.push(`%${badge}%`);
      }

      switch (sort) {
        case 'price_asc':
          query += ` ORDER BY p.price ASC`;
          break;
        case 'price_desc':
          query += ` ORDER BY p.price DESC`;
          break;
        case 'newest':
          query += ` ORDER BY p.created_at DESC`;
          break;
        default:
          query += ` ORDER BY p.sort_order ASC, p.id ASC`;
      }

      query += ` LIMIT ?`;
      params.push(parseInt(limit));

      const products = db.prepare(query).all(...params);
      const formatted = products.map(p => ({
        ...p,
        badges: JSON.parse(p.badges || '[]'),
      }));

      res.json({ success: true, data: formatted });
    } catch (err) {
      console.error('getAll products error:', err);
      res.status(500).json({ error: 'Không thể tải danh sách sản phẩm.' });
    }
  },

  /**
   * Lấy chi tiết sản phẩm theo slug
   */
  getBySlug(req, res) {
    try {
      const { slug } = req.params;
      const product = db.prepare(`
        SELECT p.*, pr.name as producer_name, pr.location as producer_location,
               pr.story as producer_story, pr.verified as producer_verified,
               pr.image as producer_image,
               b.id as batch_id, b.batch_code, b.status as batch_status,
               b.harvest_date, b.production_date, b.expiry_date,
               b.certifications, b.recall_reason, b.recall_date
        FROM products p
        LEFT JOIN producers pr ON p.producer_id = pr.id
        LEFT JOIN batches b ON p.active_batch_id = b.id
        WHERE p.slug = ? AND p.is_hidden = 0
      `).get(slug);

      if (!product) {
        return res.status(404).json({ error: 'Sản phẩm không tồn tại.' });
      }

      product.badges = JSON.parse(product.badges || '[]');
      product.certifications = JSON.parse(product.certifications || '[]');

      res.json({ success: true, data: product });
    } catch (err) {
      console.error('getBySlug error:', err);
      res.status(500).json({ error: 'Không thể tải thông tin sản phẩm.' });
    }
  },

  /**
   * Lấy sản phẩm nổi bật cho homepage
   */
  getFeatured(req, res) {
    try {
      const products = db.prepare(`
        SELECT p.*, pr.name as producer_name, pr.location as producer_location,
               b.status as batch_status, b.batch_code as active_batch_code
        FROM products p
        LEFT JOIN producers pr ON p.producer_id = pr.id
        LEFT JOIN batches b ON p.active_batch_id = b.id
        WHERE p.is_hidden = 0
        ORDER BY p.sort_order ASC LIMIT 4
      `).all();

      const formatted = products.map(p => ({
        ...p,
        badges: JSON.parse(p.badges || '[]'),
      }));

      res.json({ success: true, data: formatted });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi tải sản phẩm nổi bật.' });
    }
  },

  /**
   * Admin: tạo sản phẩm mới
   */
  create(req, res) {
    try {
      const { name, slug, category, price, unit, description, image, locality, badges, producer_id, sort_order } = req.body;

      if (!name || !slug || !price) {
        return res.status(400).json({ error: 'Thiếu thông tin bắt buộc: tên, slug, giá.' });
      }

      const result = db.prepare(`
        INSERT INTO products (name, slug, category, price, unit, description, image, locality, badges, producer_id, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(name, slug, category, price, unit || 'hũ', description, image, locality,
             JSON.stringify(badges || []), producer_id, sort_order || 0);

      res.status(201).json({ success: true, data: { id: result.lastInsertRowid } });
    } catch (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: 'Slug đã tồn tại, vui lòng chọn slug khác.' });
      }
      res.status(500).json({ error: 'Không thể tạo sản phẩm.' });
    }
  },

  /**
   * Admin: cập nhật sản phẩm
   */
  update(req, res) {
    try {
      const { id } = req.params;
      const { name, category, price, unit, description, image, locality, badges, producer_id, active_batch_id, is_hidden, sort_order } = req.body;

      db.prepare(`
        UPDATE products SET
          name = COALESCE(?, name),
          category = COALESCE(?, category),
          price = COALESCE(?, price),
          unit = COALESCE(?, unit),
          description = COALESCE(?, description),
          image = COALESCE(?, image),
          locality = COALESCE(?, locality),
          badges = COALESCE(?, badges),
          producer_id = COALESCE(?, producer_id),
          active_batch_id = COALESCE(?, active_batch_id),
          is_hidden = COALESCE(?, is_hidden),
          sort_order = COALESCE(?, sort_order)
        WHERE id = ?
      `).run(name, category, price, unit, description, image, locality,
             badges ? JSON.stringify(badges) : null,
             producer_id, active_batch_id, is_hidden, sort_order, id);

      res.json({ success: true, message: 'Cập nhật sản phẩm thành công.' });
    } catch (err) {
      res.status(500).json({ error: 'Không thể cập nhật sản phẩm.' });
    }
  },

  /**
   * Admin: lấy tất cả sản phẩm (kể cả ẩn)
   */
  getAllAdmin(req, res) {
    try {
      const products = db.prepare(`
        SELECT p.*, pr.name as producer_name, b.batch_code, b.status as batch_status
        FROM products p
        LEFT JOIN producers pr ON p.producer_id = pr.id
        LEFT JOIN batches b ON p.active_batch_id = b.id
        ORDER BY p.sort_order ASC, p.id ASC
      `).all();

      const formatted = products.map(p => ({
        ...p,
        badges: JSON.parse(p.badges || '[]'),
      }));

      res.json({ success: true, data: formatted });
    } catch (err) {
      res.status(500).json({ error: 'Lỗi tải danh sách sản phẩm.' });
    }
  },
};

module.exports = productController;
