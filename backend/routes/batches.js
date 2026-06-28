const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');
const { requireAuth } = require('../middleware/auth');

// Public
router.get('/:batchCode', batchController.getByCode);

// Admin
router.get('/', requireAuth, batchController.getAll);
router.post('/', requireAuth, batchController.create);
router.put('/:id', requireAuth, batchController.update);

module.exports = router;
