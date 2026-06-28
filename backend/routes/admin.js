const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth } = require('../middleware/auth');

router.post('/login', adminController.login);
router.post('/logout', requireAuth, adminController.logout);
router.get('/stats', requireAuth, adminController.getStats);
router.get('/producers', requireAuth, adminController.getProducers);

module.exports = router;
