const express = require('express');
const router = express.Router();
const { getUsers,getUserById} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authmiddleware');

router.get('/', protect, authorize('admin', 'leader'), getUsers);
router.get('/:id', protect, authorize('admin', 'leader'), getUserById);

module.exports = router;