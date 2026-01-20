const Team = require('../models/Team');
const User = require('../models/User');

//POST /api/teams
exports.createTeam = async (req, res) => {
    try {
        const { name } = req.body;

        const teamExists = await Team.findOne({ name });
        if (teamExists) {
            return res.status(400).json({ success: false, message: 'Tên phòng ban đã tồn tại' });
        }

        const team = await Team.create({ name });
        res.status(201).json({ success: true, data: team });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

//GET /api/teams
exports.getTeams = async (req, res) => {
    try {
        const teams = await Team.find();
        res.status(200).json({ success: true, count: teams.length, data: teams });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @route   DELETE /api/teams/:id
exports.deleteTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.id);
        if (!team) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy phòng ban' });
        }

        const hasUsers = await User.exists({ teamId: req.params.id });
        if (hasUsers) {
            return res.status(400).json({ 
                success: false, 
                message: 'Không thể xóa phòng ban đang có nhân viên. Hãy chuyển nhân viên sang team khác trước.' 
            });
        }

        await team.deleteOne();
        res.status(200).json({ success: true, message: 'Đã xóa phòng ban thành công' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/teams/:teamId/members
exports.getTeamMembers = async (req, res) => {
    try {
        const { teamId } = req.params;

        const team = await Team.findById(teamId);
        if (!team) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy phòng ban' });
        }

        const members = await User.find({ teamId }).select('-password'); // Ẩn mật khẩu khi trả về

        res.status(200).json({
            success: true,
            count: members.length,
            teamName: team.name,
            data: members
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


//ATCH /api/users/:userId/assign-team
exports.assignUserToTeam = async (req, res) => {
    try {
        const { userId } = req.params;
        const { teamId } = req.body;

        const team = await Team.findById(teamId);
        if (!team) {
            return res.status(404).json({ success: false, message: 'Phòng ban đích không tồn tại' });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { teamId: teamId },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
        }

        res.status(200).json({
            success: true,
            message: `Đã chuyển nhân viên ${user.name} vào phòng ${team.name}`,
            data: user
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};