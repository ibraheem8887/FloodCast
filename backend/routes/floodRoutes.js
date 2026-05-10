const express = require('express');
const router = express.Router();
const floodController = require('../controllers/floodController');

/**
 * Historical Flood Data Routes
 */

// Route to find historical records for the nearest district based on location
router.get('/lookup', floodController.lookup);

// Optional: Route to list all districts and their centroids
router.get('/districts', floodController.districts);

module.exports = router;
