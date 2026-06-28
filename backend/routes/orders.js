const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');

// Public
router.post('/', orderController.create);
router.get('/:orderCode', orderController.getByCode);

// Admin
router.get('/', requireAuth, orderController.getAll);
router.put('/:id/status', requireAuth, orderController.updateStatus);

module.exports = router;
