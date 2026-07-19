const rateLimit = require('express-rate-limit');

// General API Rate Limiting: 100 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
    statusCode: 429
  }
});

// URL Creation Endpoint Rate Limiting: 15 requests per minute
const createUrlLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many link creation requests. Please try again after 1 minute.',
    statusCode: 429
  }
});

module.exports = {
  apiLimiter,
  createUrlLimiter
};
