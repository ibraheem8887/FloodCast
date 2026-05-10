// routes/reportRoutes.js
const express = require('express');
const router = express.Router();

const { verifyUser, verifyAdmin } = require('../middleware/auth');
const {
  createReport,
  downloadReportPDF,
  getAllReports,
  getSingleReport,
  deleteReport
} = require('../controllers/reportController');


// USER — CREATE REPORT
// USER — CREATE REPORT
router.post('/', createReport);

// ADMIN — GET ALL REPORTS
router.get('/all', verifyAdmin, getAllReports);

// ADMIN — GET SINGLE REPORT
router.get('/view/:id', verifyAdmin, getSingleReport);

router.delete('/:id', verifyAdmin, deleteReport);

module.exports = router;
