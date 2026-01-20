const express = require('express');
const router = express.Router();
const { createTeam, getTeams, deleteTeam ,getTeamMembers , assignUserToTeam } = require('../controllers/teamController');
const { protect, authorize } = require('../middleware/authmiddleware');

router.route('/')
    .get(protect, getTeams)
    .post(protect, authorize('admin'), createTeam);

router.route('/:id')
    .delete(protect, authorize('admin'), deleteTeam);


// Trong teamRoutes.js
router.get('/:teamId/members', protect, getTeamMembers);

// Trong userRoutes.js
router.patch('/:userId/assign-team', protect, authorize('admin'), assignUserToTeam);

module.exports = router;