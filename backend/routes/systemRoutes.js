const express = require('express');
const router = express.Router();

const { verifyAdmin } = require('../middleware/auth');
const { getSystemMetrics } = require('../controllers/systemController');

// GET /api/system/metrics
router.get('/metrics', verifyAdmin, getSystemMetrics);

module.exports = router;
