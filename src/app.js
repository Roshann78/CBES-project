const crypto = require('crypto');
global.crypto = crypto;

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

// Route imports
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const cartRoutes = require('./routes/cartRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Middleware & Config imports
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const corsOptions = require('./config/cors');

const app = express();

// ─── Global Middleware ────────────────────────────────────────────

// Security headers
app.use(helmet());

// CORS
app.use(cors(corsOptions));

// HTTP request logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Gzip compression
app.use(compression());

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// ─── Root & Health Check Endpoints ────────────────────────────────

// Root endpoint: API documentation / directory
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the CBES E-Commerce API',
    endpoints: {
      health: 'GET /api/v1/health',
      dashboard: 'GET /api/v1/dashboard',
      products: {
        getAll: 'GET /api/v1/products',
        getFeatured: 'GET /api/v1/products/featured',
        getTopRated: 'GET /api/v1/products/top-rated',
        getByCategory: 'GET /api/v1/products/category/:category',
        getSingle: 'GET /api/v1/products/:id',
        create: 'POST /api/v1/products',
        update: 'PUT /api/v1/products/:id',
        delete: 'DELETE /api/v1/products/:id',
      },
      categories: {
        getAll: 'GET /api/v1/categories',
        getSingle: 'GET /api/v1/categories/:id',
        create: 'POST /api/v1/categories',
        update: 'PUT /api/v1/categories/:id',
        delete: 'DELETE /api/v1/categories/:id',
      },
      reviews: {
        getAllForProduct: 'GET /api/v1/reviews/:productId',
        add: 'POST /api/v1/reviews',
        delete: 'DELETE /api/v1/reviews/:id',
      },
      cart: {
        get: 'GET /api/v1/cart',
        addOrUpdate: 'POST /api/v1/cart',
        remove: 'DELETE /api/v1/cart/:productId',
      },
      orders: {
        getAll: 'GET /api/v1/orders',
        getSingle: 'GET /api/v1/orders/:id',
        placeOrder: 'POST /api/v1/orders',
        updateStatus: 'PUT /api/v1/orders/:id/status',
      },
    },
  });
});

// Detailed Health Check
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'UP',
    environment: process.env.NODE_ENV,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ─── Mount API Routes ─────────────────────────────────────────────

app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// ─── Error Handling ───────────────────────────────────────────────

app.use(notFound);
app.use(errorHandler);

module.exports = app;
