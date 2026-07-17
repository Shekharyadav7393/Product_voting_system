const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const userAuth = require('../middleware/userAuth');
const requireRole = require('../middleware/requireRole');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/profile', userAuth, userController.getProfile);
router.put('/profile', userAuth, userController.updateProfile);

// Admin-only route to update user role
router.put('/:id/role', userAuth, requireRole('admin'), userController.updateUserRole);

module.exports = router;
