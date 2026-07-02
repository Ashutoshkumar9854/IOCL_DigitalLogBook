const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllUsers, updateUserByAdmin } = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/me', getProfile);
router.put('/profile', updateProfile);
router.get('/', authorizeRoles('Admin'), getAllUsers);
router.put('/:id', authorizeRoles('Admin'), updateUserByAdmin);

module.exports = router;
