const express = require('express');
const router = express.Router();
const { getDashboardStats, queryExportData } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/dashboard', getDashboardStats);
router.get('/export', queryExportData);

module.exports = router;
