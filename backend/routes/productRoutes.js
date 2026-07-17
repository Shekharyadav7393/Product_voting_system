const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const userAuth = require('../middleware/userAuth');
const protect = require('../middleware/auth');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/trending', productController.getTrendingProducts);
router.get('/subcategory/:subcategoryId', productController.getProductsBySubcategory);
router.get('/category/:categoryId', productController.getProductsByCategory);
router.get('/:id', productController.getProduct);

// Protected routes (user auth)
router.post('/', userAuth, productController.createProduct);
router.put('/:id', userAuth, productController.updateProduct);
router.delete('/:id', userAuth, productController.deleteProduct);
router.get('/company/my-products', userAuth, productController.getCompanyProducts);

module.exports = router;
