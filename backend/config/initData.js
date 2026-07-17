const User = require('../models/user');
const Category = require('../models/category');
const Subcategory = require('../models/subcategory');
const Product = require('../models/product');
const SiteSettings = require('../models/siteSettings');

const initializeData = async () => {
  try {
    // 1. Create Admin user if not exists
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@productvote.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = new User({
        name: 'Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Admin user created:', adminEmail);
    } else {
      // Ensure role is admin
      if (admin.role !== 'admin') {
        admin.role = 'admin';
        await admin.save();
        console.log('✅ Admin role updated for:', adminEmail);
      }
    }

    // 2. Create default site settings if not exists
    const existingSettings = await SiteSettings.findOne();
    if (!existingSettings) {
      await SiteSettings.create({});
      console.log('✅ Default site settings created');
    }

    // 3. Create default categories if none exist
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      const cats = await Category.insertMany([
        { title: 'Electronics', description: 'Smartphones, laptops, gadgets, and cutting-edge electronic devices' },
        { title: 'Fashion & Lifestyle', description: 'Clothing, accessories, footwear, and lifestyle products' },
        { title: 'Home & Kitchen', description: 'Home appliances, furniture, kitchen gadgets, and decor items' },
        { title: 'Health & Fitness', description: 'Fitness equipment, supplements, wellness devices, and health products' },
        { title: 'Software & Apps', description: 'Mobile apps, SaaS tools, productivity software, and digital services' },
        { title: 'Food & Beverages', description: 'Packaged foods, beverages, snacks, and specialty food products' }
      ]);
      console.log(`✅ ${cats.length} categories created`);

      // 4. Create subcategories
      const catMap = {};
      cats.forEach(c => { catMap[c.title] = c._id; });

      const subs = await Subcategory.insertMany([
        // Electronics
        { title: 'Smartphones', description: 'Latest smartphones and mobile devices', categoryId: catMap['Electronics'] },
        { title: 'Laptops & PCs', description: 'Laptops, desktops, and computing devices', categoryId: catMap['Electronics'] },
        { title: 'Audio & Wearables', description: 'Earbuds, headphones, smartwatches, and wearable tech', categoryId: catMap['Electronics'] },
        // Fashion
        { title: 'Men\'s Fashion', description: 'Men\'s clothing, shoes, and accessories', categoryId: catMap['Fashion & Lifestyle'] },
        { title: 'Women\'s Fashion', description: 'Women\'s clothing, bags, and accessories', categoryId: catMap['Fashion & Lifestyle'] },
        { title: 'Footwear', description: 'Shoes, sneakers, and sports footwear', categoryId: catMap['Fashion & Lifestyle'] },
        // Home & Kitchen
        { title: 'Kitchen Appliances', description: 'Mixers, blenders, air fryers, and cooking gadgets', categoryId: catMap['Home & Kitchen'] },
        { title: 'Smart Home', description: 'Smart lights, cameras, speakers, and IoT devices', categoryId: catMap['Home & Kitchen'] },
        // Health & Fitness
        { title: 'Fitness Equipment', description: 'Home gym, treadmills, dumbbells, and yoga gear', categoryId: catMap['Health & Fitness'] },
        { title: 'Supplements', description: 'Protein, vitamins, and health supplements', categoryId: catMap['Health & Fitness'] },
        // Software
        { title: 'Productivity Tools', description: 'Task managers, note apps, and collaboration tools', categoryId: catMap['Software & Apps'] },
        { title: 'Mobile Apps', description: 'iOS and Android applications', categoryId: catMap['Software & Apps'] },
        // Food
        { title: 'Healthy Snacks', description: 'Protein bars, nuts, and healthy munchies', categoryId: catMap['Food & Beverages'] },
        { title: 'Beverages', description: 'Energy drinks, juices, and specialty drinks', categoryId: catMap['Food & Beverages'] }
      ]);
      console.log(`✅ ${subs.length} subcategories created`);

      const subMap = {};
      subs.forEach(s => { subMap[s.title] = s._id; });

      // 5. Create initial products
      const products = await Product.insertMany([
        {
          name: 'ProMax Ultra Phone',
          description: 'Next-generation flagship smartphone with 200MP camera, 120Hz AMOLED display, and all-day battery life. Features AI-powered photography and 5G connectivity.',
          category: catMap['Electronics'], subcategory: subMap['Smartphones'],
          company: admin._id, price: 79999, targetMarket: 'Tech enthusiasts', launchDate: new Date('2025-03-15'),
          features: ['200MP Camera', '120Hz AMOLED', '5000mAh Battery', '5G Ready'], status: 'voting'
        },
        {
          name: 'AirBuds Pro Max',
          description: 'Premium true wireless earbuds with active noise cancellation, spatial audio, and 36-hour battery with charging case.',
          category: catMap['Electronics'], subcategory: subMap['Audio & Wearables'],
          company: admin._id, price: 12999, targetMarket: 'Music lovers', launchDate: new Date('2025-04-01'),
          features: ['Active Noise Cancellation', 'Spatial Audio', '36hr Battery', 'IPX5 Waterproof'], status: 'voting'
        },
        {
          name: 'SwiftBook Laptop 14',
          description: 'Ultra-thin business laptop with M3 chip, 14-inch Retina display, 20-hour battery life, and premium aluminum body.',
          category: catMap['Electronics'], subcategory: subMap['Laptops & PCs'],
          company: admin._id, price: 124999, targetMarket: 'Professionals', launchDate: new Date('2025-05-20'),
          features: ['M3 Chip', '16GB RAM', '512GB SSD', '20hr Battery'], status: 'voting'
        },
        {
          name: 'FitTrack Smart Band',
          description: 'Advanced fitness tracker with heart rate monitoring, SpO2, sleep tracking, GPS, and 14-day battery life.',
          category: catMap['Health & Fitness'], subcategory: subMap['Fitness Equipment'],
          company: admin._id, price: 4999, targetMarket: 'Fitness enthusiasts', launchDate: new Date('2025-06-01'),
          features: ['Heart Rate Monitor', 'SpO2', 'GPS', '14-day Battery', 'Water Resistant'], status: 'voting'
        },
        {
          name: 'ProteinMax Whey Isolate',
          description: 'Premium whey protein isolate with 28g protein per serving, zero sugar, and amazing chocolate flavor. Lab tested and certified.',
          category: catMap['Health & Fitness'], subcategory: subMap['Supplements'],
          company: admin._id, price: 2499, targetMarket: 'Gym goers', launchDate: new Date('2025-03-01'),
          features: ['28g Protein', 'Zero Sugar', 'Lab Tested', '30 Servings'], status: 'voting'
        },
        {
          name: 'SmartAir Fryer Pro',
          description: 'WiFi-enabled air fryer with 6.5L capacity, 12 preset modes, touch screen, and recipe app integration.',
          category: catMap['Home & Kitchen'], subcategory: subMap['Kitchen Appliances'],
          company: admin._id, price: 8999, targetMarket: 'Home cooks', launchDate: new Date('2025-04-15'),
          features: ['WiFi Connected', '6.5L Capacity', '12 Presets', 'Recipe App'], status: 'voting'
        },
        {
          name: 'HomeSense Smart Hub',
          description: 'Central smart home hub that controls all your IoT devices. Works with Alexa, Google Home, and HomeKit.',
          category: catMap['Home & Kitchen'], subcategory: subMap['Smart Home'],
          company: admin._id, price: 6999, targetMarket: 'Smart home users', launchDate: new Date('2025-07-01'),
          features: ['Multi-protocol', 'Voice Control', 'Automation', '100+ Device Support'], status: 'voting'
        },
        {
          name: 'TaskFlow Pro',
          description: 'All-in-one productivity suite combining project management, notes, calendar, and team collaboration. AI-powered task prioritization.',
          category: catMap['Software & Apps'], subcategory: subMap['Productivity Tools'],
          company: admin._id, price: 999, targetMarket: 'Remote teams', launchDate: new Date('2025-02-01'),
          features: ['AI Task Priority', 'Team Collaboration', 'Calendar Sync', 'API Integration'], status: 'voting'
        },
        {
          name: 'UrbanStyle Sneakers X1',
          description: 'Premium lifestyle sneakers with memory foam insoles, breathable mesh, and bold streetwear design. Limited edition colorways.',
          category: catMap['Fashion & Lifestyle'], subcategory: subMap['Footwear'],
          company: admin._id, price: 5999, targetMarket: 'Young adults', launchDate: new Date('2025-05-01'),
          features: ['Memory Foam', 'Breathable Mesh', 'Limited Edition', 'Durable Sole'], status: 'voting'
        },
        {
          name: 'NutriBar Energy Bites',
          description: 'All-natural energy bars with dates, almonds, and dark chocolate. No preservatives, gluten-free, and perfect for on-the-go nutrition.',
          category: catMap['Food & Beverages'], subcategory: subMap['Healthy Snacks'],
          company: admin._id, price: 599, targetMarket: 'Health-conscious consumers', launchDate: new Date('2025-03-10'),
          features: ['All Natural', 'Gluten Free', 'No Preservatives', '200 Calories'], status: 'voting'
        }
      ]);
      console.log(`✅ ${products.length} initial products created`);
    }

    console.log('✅ Data initialization complete');
  } catch (error) {
    console.error('❌ Data initialization error:', error.message);
  }
};

module.exports = initializeData;
