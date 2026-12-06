// backend/routes/Chat.js
const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const User = require('../models/User');
const authMiddleware = require('../middlewares/auth.js');

router.post('/start', authMiddleware, async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const admin = await User.findOne({ isAdmin: true });
        if (!admin) {
            return res.status(404).json({ error: 'No admin found' });
        }

        let chat = await Chat.findOne({
            participants: { $all: [userId, admin._id] },
        });

        if (!chat) {
            chat = new Chat({
                participants: [userId, admin._id],
                messages: [],
            });
            await chat.save();
        }

        res.json(chat);
    } catch (error) {
        console.error('Error starting chat:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/list/:userId', authMiddleware, async (req, res) => {
    try {
        const userId = req.params.userId;
        if (userId !== req.user._id && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const chats = await Chat.find({ participants: userId })
            .populate('participants', 'username email')
            .sort({ lastMessageTime: -1 });
        res.json(chats);
    } catch (error) {
        console.error('Error fetching chats:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/:chatId', authMiddleware, async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.chatId)
            .populate('participants', 'username email');
        if (!chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }
        if (!chat.participants.some((p) => p._id.toString() === req.user._id) && !req.user.isAdmin) {
            return res.status(403).json({ error: 'Unauthorized' });
        }
        res.json(chat);
    } catch (error) {
        console.error('Error fetching chat:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;