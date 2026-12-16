const express = require('express');
const Conversation = require('../models/Conversation');

const router = express.Router();

// CREATE a conversation
router.post('/', async (req, res) => {
    try {
        const { studentName, messages } = req.body;

        if (!studentName || !studentName.trim()) {
            return res.status(400).json({
                error: 'Student name is required'
            });
        }

        const conversation = await Conversation.create({
            studentName: studentName.trim(),
            messages: messages || []
        });

        res.status(201).json({
            message: 'Conversation created successfully',
            conversation
        });
    } catch (error) {
        res.status(500).json({
            error: 'Unable to create conversation'
        });
    }
});

// READ all conversations
router.get('/', async (req, res) => {
    try {
        const conversations = await Conversation.find()
            .sort({ createdAt: -1 });

        res.status(200).json(conversations);
    } catch (error) {
        res.status(500).json({
            error: 'Unable to fetch conversations'
        });
    }
});

// READ one conversation
router.get('/:id', async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.id);

        if (!conversation) {
            return res.status(404).json({
                error: 'Conversation not found'
            });
        }

        res.status(200).json(conversation);
    } catch (error) {
        res.status(400).json({
            error: 'Invalid conversation ID'
        });
    }
});

// UPDATE a conversation
router.patch('/:id', async (req, res) => {
    try {
        const conversation = await Conversation.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!conversation) {
            return res.status(404).json({
                error: 'Conversation not found'
            });
        }

        res.status(200).json({
            message: 'Conversation updated successfully',
            conversation
        });
    } catch (error) {
        res.status(400).json({
            error: 'Unable to update conversation'
        });
    }
});

// DELETE a conversation
router.delete('/:id', async (req, res) => {
    try {
        const conversation = await Conversation.findByIdAndDelete(
            req.params.id
        );

        if (!conversation) {
            return res.status(404).json({
                error: 'Conversation not found'
            });
        }

        res.status(200).json({
            message: 'Conversation deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            error: 'Unable to delete conversation'
        });
    }
});

module.exports = router;