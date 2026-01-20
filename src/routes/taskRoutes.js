const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authmiddleware');
const {createTask,updateAssignmentStatus,getMyTasks,getTasks}  = require('../controllers/taskController');


router.post('/', protect, authorize('leader', 'admin'), createTask);

router.get('/', protect,authorize('admin'), getTasks);

router.patch('/:id/status', protect, updateAssignmentStatus);

router.get('/my-tasks', protect, getMyTasks);

module.exports = router;
