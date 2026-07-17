const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
  primaryColor: { type: String, default: '#8b5cf6' },
  secondaryColor: { type: String, default: '#6366f1' },
  bgColor: { type: String, default: '#0a0e1a' },
  siteName: { type: String, default: 'ProductVote' },
  heroTitle: { type: String, default: 'Shape the Future of Products' },
  heroSubtitle: { type: String, default: 'Vote on upcoming products and help companies understand what the market really needs.' },
  footerText: { type: String, default: 'Building the Future.' }
}, { timestamps: true });

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
