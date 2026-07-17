const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const userAuth = require('../middleware/userAuth');
const requireRole = require('../middleware/requireRole');

// Public routes
router.get("/", categoryController.getCategories);
router.get("/:id", categoryController.getCategoryById);

// Protected routes (Only admins can manage)
router.post("/create", userAuth, requireRole('admin'), categoryController.createCategory);
router.put("/:id", userAuth, requireRole('admin'), categoryController.updateCategory);
router.delete("/delete", userAuth, requireRole('admin'), categoryController.deleteCategory);
router.delete("/:id", userAuth, requireRole('admin'), categoryController.deleteCategory);

module.exports = router;
