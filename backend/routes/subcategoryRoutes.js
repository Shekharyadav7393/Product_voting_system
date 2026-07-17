const express = require('express');
const router = express.Router();
const subcategoryController = require('../controllers/subCategoryController');
const userAuth = require('../middleware/userAuth');
const requireRole = require('../middleware/requireRole');

// Public
router.get('/', subcategoryController.getSubcategories);
router.get('/category/:categoryId', async (req, res, next) => {
  req.query.categoryId = req.params.categoryId;
  return subcategoryController.getSubcategories(req, res, next);
});
router.get('/:id', subcategoryController.getSubcategoryById);

// Protected (Only admins can manage)
router.post('/create', userAuth, requireRole('admin'), subcategoryController.createSubcategory);
router.put('/update/:id', userAuth, requireRole('admin'), subcategoryController.updateSubcategory);
router.delete('/delete/:id', userAuth, requireRole('admin'), subcategoryController.deleteSubcategory);

module.exports = router;
