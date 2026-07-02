const express = require('express');
const router = express.Router();
const { createLog, getLogs, getLogById, updateLog, deleteLog, updateLogStatus } = require('../controllers/logController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').post(createLog).get(getLogs);
router.route('/:id').get(getLogById).put(updateLog).delete(deleteLog);
router.put('/:id/status', authorizeRoles('Admin', 'Manager'), updateLogStatus);

module.exports = router;
