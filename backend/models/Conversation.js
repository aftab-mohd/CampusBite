const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ['user', 'assistant'],
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    }
}, { _id: false });

const conversationSchema = new mongoose.Schema({
    studentName: {
        type: String,
        required: true,
        trim: true
    },
    messages: {
        type: [messageSchema],
        default: []
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Conversation', conversationSchema);