const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');
const { requireAuth } = require('../middleware/auth');

router.post('/', supportController.create);
router.get('/', requireAuth, supportController.getAll);
router.put('/:id/status', requireAuth, supportController.updateStatus);

module.exports = router;
