const express = require('express');
const router = express.Router();
const SiteSettings = require('../models/siteSettings');
const userAuth = require('../middleware/userAuth');
const requireRole = require('../middleware/requireRole');

// Public - get settings
router.get('/', async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) settings = await SiteSettings.create({});
    res.json(settings);
  } catch (e) {
    console.error('Get settings error:', e);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: e.message }) 
    });
  }
});

// Protected - update settings (Only admins can manage)
router.put('/', userAuth, requireRole('admin'), async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) settings = new SiteSettings();
    
    // Whitelist only allowed fields to prevent mass assignment
    const whitelist = ['primaryColor', 'secondaryColor', 'bgColor', 'siteName', 'heroTitle', 'heroSubtitle', 'footerText'];
    whitelist.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });
    
    await settings.save();
    res.json(settings);
  } catch (e) {
    console.error('Update settings error:', e);
    res.status(500).json({ 
      message: 'Server error', 
      ...(process.env.NODE_ENV !== 'production' && { error: e.message }) 
    });
  }
});

module.exports = router;
