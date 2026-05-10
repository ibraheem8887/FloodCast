const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const { getLogs } = require('../controllers/logController');

router.get('/', verifyAdmin, getLogs);

module.exports = router;
