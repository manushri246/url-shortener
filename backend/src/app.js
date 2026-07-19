const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const routes = require('./routes/url.routes');
const errorHandler = require('./middlewares/errorHandler');
const { apiLimiter } = require('./middlewares/rateLimiter');

const app = express();

// Request logging
app.use(morgan('dev'));

// CORS configuration to allow access from frontend origins
app.use(cors({
  origin: '*', // Allow all origins for testing. In production, restrict to frontend.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply rate limiting to all /api endpoints
app.use('/api', apiLimiter);

// Mount main routing
app.use('/', routes);

// Unmatched route handler (404)
app.use((req, res, next) => {
  const error = new Error('Route not found');
  error.statusCode = 404;
  next(error);
});

// Centralized error handling middleware
app.use(errorHandler);

module.exports = app;
