const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const userAuth = require('../middleware/userAuth');
const { adminAuth } = require('../middleware/auth');
const suggestionController = require('../controllers/suggestionController');

// User endpoints
router.post('/', userAuth, upload.array('images', 5), upload.validateUploadedFiles, suggestionController.createSuggestion);
router.get('/my', userAuth, suggestionController.getMySuggestions);

// Admin endpoints
router.get('/', adminAuth, suggestionController.listSuggestions);
router.put('/:id', adminAuth, suggestionController.updateSuggestion);

module.exports = router;
