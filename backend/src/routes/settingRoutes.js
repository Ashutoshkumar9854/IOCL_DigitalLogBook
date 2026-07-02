const express = require('express');
const router = express.Router();
const { getSettings, updateSetting } = require('../controllers/settingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getSettings);
router.put('/:key', authorizeRoles('Admin'), updateSetting);

module.exports = router;
