const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { adminAuth } = require('../middleware/auth');

router.post('/login', adminController.loginAdmin);
router.get('/profile', adminAuth, adminController.getProfile);

module.exports = router;
