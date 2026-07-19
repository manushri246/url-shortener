const express = require('express');
const router = express.Router();
const urlController = require('../controllers/url.controller');
const { validateUrlCreate, validateUrlUpdate } = require('../middlewares/validateUrl');
const { createUrlLimiter } = require('../middlewares/rateLimiter');

// --- API Endpoints ---

// Create short URL (Rate limited & Validated)
router.post('/api/urls', createUrlLimiter, validateUrlCreate, urlController.createShortUrl);

// List all URLs (Paginated)
router.get('/api/urls', urlController.listUrls);

// Get metadata for a specific URL
router.get('/api/urls/:shortCode', urlController.getUrlMetadata);

// Update a short URL metadata
router.put('/api/urls/:shortCode', validateUrlUpdate, urlController.updateUrl);

// Delete a short URL (Soft or Hard)
router.delete('/api/urls/:shortCode', urlController.deleteUrl);

// Get analytics stats for a specific URL
router.get('/api/urls/:shortCode/stats', urlController.getUrlStats);

// --- Public Redirect Endpoint ---

// 302 Redirect to original URL (Matches anything not caught by API routes above)
router.get('/:shortCode', urlController.redirectUrl);

module.exports = router;
