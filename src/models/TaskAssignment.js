const mongoose = require('mongoose');

const taskAssignmentSchema = new mongoose.Schema({
    taskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['PENDING', 'IN_PROGRESS', 'DONE', 'CANCELLED'],
        default: 'PENDING'
    },
    note: String, 
    completedAt: Date
}, { timestamps: true });

taskAssignmentSchema.index({ taskId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('TaskAssignment', taskAssignmentSchema);