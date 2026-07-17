require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const mongoose = require('./config/database');
const { Server } = require('socket.io');
const { isRealtimeEnabled } = require('./config/flags');

const adminRoutes = require('./routes/adminRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subcategoryRoutes = require('./routes/subcategoryRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const voteRoutes = require('./routes/voteRoutes');

const settingsRoutes = require('./routes/settingsRoutes');
let suggestionRoutes;
try { suggestionRoutes = require('./routes/suggestionRoutes'); } catch (e) { suggestionRoutes = null; }

const initializeData = require('./config/initData');

const app = express();
const server = http.createServer(app);

// Connect database and run initialization
mongoose().then(() => {
  initializeData();
});

// Security middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || '*',
  credentials: true
}));
app.options('*', cors({
  origin: process.env.CLIENT_ORIGIN || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());
app.use('/uploads', express.static('uploads'));

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500 });
app.use('/api', apiLimiter);

// Socket.io (feature-flagged)
if (isRealtimeEnabled()) {
  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_ORIGIN || '*', methods: ['GET', 'POST'], credentials: true }
  });
  app.set('io', io);
  io.on('connection', (socket) => { socket.on('disconnect', () => {}); });
}

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/admin', adminRoutes);
if (suggestionRoutes) app.use('/api/suggestions', suggestionRoutes);
app.use('/api/settings', settingsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ message: 'Product Voting API is running!' });
});

// Serve React frontend in production
const buildPath = path.join(__dirname, '..', 'myapp', 'build');
app.use(express.static(buildPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  if (process.env.NODE_ENV === 'production') {
    res.status(500).json({ message: 'Something went wrong!' });
  } else {
    res.status(500).json({ message: 'Something went wrong!', error: err.message });
  }
});

// Export app and server for tests
module.exports = { app, server };

// Only listen if executed directly
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(` Server running on port ${PORT}`);
    console.log(` Product Voting API is ready!`);
  });
}
