const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    assignType: {
        type: String,
        enum: ['USER', 'TEAM', 'ALL'],
        required: true
    },

    targetTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team'
    },

    priority: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH'],
        default: 'MEDIUM'
    },

    status: {
        type: String,
        enum: ['TODO', 'IN_PROGRESS', 'DONE'],
        default: 'TODO'
    },

    dueDate: Date
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);