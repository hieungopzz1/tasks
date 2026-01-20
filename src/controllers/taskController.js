const Task = require('../models/Task');
const TaskAssignment = require('../models/TaskAssignment');
const User = require('../models/User');
const Team = require('../models/Team');

// GET /api/tasks
exports.createTask = async (req, res) => {
    try {
        const { title, description, assignType, targetTeam, targetUser, priority, dueDate } = req.body;
        const createdBy = req.user.id;

        if (assignType === 'TEAM') {
            const teamExists = await Team.findById(targetTeam);
            if (!teamExists) {
                return res.status(404).json({ success: false, message: "Team không tồn tại trên hệ thống" });
            }
            
            const memberCount = await User.countDocuments({ teamId: targetTeam });
            if (memberCount === 0) {
                return res.status(400).json({ success: false, message: "Team này hiện chưa có nhân viên để giao việc" });
            }
        } 
        
        if (assignType === 'USER') {
            const userExists = await User.findById(targetUser);
            if (!userExists) {
                return res.status(404).json({ success: false, message: "Nhân viên được chỉ định không tồn tại" });
            }
        }


        const newTask = new Task({
            title,
            description,
            assignType,
            targetTeam: assignType === 'TEAM' ? targetTeam : null,
            priority,
            dueDate,
            createdBy
        });

        const savedTask = await newTask.save();
        let assignments = [];

        if (assignType === 'TEAM') {
            const members = await User.find({ teamId: targetTeam });
            assignments = members.map(member => ({
                taskId: savedTask._id,
                userId: member._id,
                assignedBy: createdBy
            }));
        } 
        else if (assignType === 'USER') {
            assignments.push({
                taskId: savedTask._id,
                userId: targetUser,
                assignedBy: createdBy
            });
        }
        else if (assignType === 'ALL') {
            const allUsers = await User.find({ role: 'staff' });
            assignments = allUsers.map(user => ({
                taskId: savedTask._id,
                userId: user._id,
                assignedBy: createdBy
            }));
        }

        if (assignments.length > 0) {
            await TaskAssignment.insertMany(assignments);
        }

        res.status(201).json({
            success: true,
            message: "Task created and assigned successfully",
            data: savedTask
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

//GET /api/tasks
exports.getTasks = async (req, res) => {
    try {
        const tasks = await Task.find().populate('createdBy', 'name email').populate('targetTeam', 'name');
        res.status(200).json({ success: true, count: tasks.length, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }   
};

// PATCH /api/assignments/:id/status
exports.updateAssignmentStatus = async (req, res) => {
    try {
        const { status, note } = req.body;
        const assignmentId = req.params.id;

        const assignment = await TaskAssignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({ success: false, message: "Không tìm thấy bản ghi phân công" });
        }

        if (assignment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: "Bạn không có quyền cập nhật công việc của người khác" });
        }

        assignment.status = status;
        assignment.note = note || assignment.note;

        if (status === 'DONE') {
            assignment.completedAt = Date.now();
        }

        await assignment.save();

        res.status(200).json({
            success: true,
            message: "Cập nhật trạng thái thành công",
            data: assignment
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/tasks/my-tasks
exports.getMyTasks = async (req, res) => {
    try {
        const userId = req.user.id;
        const userTeamId = req.user.teamId; 

        const teamTasks = await Task.find({
            $or: [
                { targetTeam: userTeamId, assignType: 'TEAM' },
                { assignType: 'ALL' }
            ]
        }).populate('createdBy', 'name email');

        const directAssignments = await TaskAssignment.find({ userId })
            .populate({
                path: 'taskId',
                populate: { path: 'createdBy', select: 'name email' }
            });

        res.status(200).json({
            success: true,
            message: "Danh sách công việc cá nhân và bộ phận",
            teamTasks,        
            directAssignments 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};