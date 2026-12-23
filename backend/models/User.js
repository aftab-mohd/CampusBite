
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['STUDENT', 'STAFF'],
        default: 'STUDENT'
    }
}, {
    timestamps: true
});

// MongoDB index for searching users by role
userSchema.index({ role: 1 });

module.exports = mongoose.model('User', userSchema);
