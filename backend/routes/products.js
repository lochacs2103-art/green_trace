const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { requireAuth } = require('../middleware/auth');

// Public routes
router.get('/', productController.getAll);
router.get('/featured', productController.getFeatured);
router.get('/:slug', productController.getBySlug);

// Admin routes
router.get('/admin/all', requireAuth, productController.getAllAdmin);
router.post('/', requireAuth, productController.create);
router.put('/:id', requireAuth, productController.update);

module.exports = router;
