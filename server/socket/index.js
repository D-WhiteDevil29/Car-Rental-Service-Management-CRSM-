// backend/socket/index.js
const Chat = require('../models/Chat');

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        socket.on('joinChat', ({ chatId, userId }) => {
            socket.join(chatId);
            socket.userId = userId;
        });

        socket.on('sendMessage', async ({ chatId, senderId, content, media, mediaType, emoji }) => {
            try {
                const chat = await Chat.findById(chatId);
                const message = {
                    sender: senderId,
                    content,
                    media,
                    mediaType,
                    emoji,
                    timestamp: new Date(),
                };

                chat.messages.push(message);
                chat.lastMessage = content || 'Media';
                chat.lastMessageTime = new Date();
                chat.unreadCount += 1;

                await chat.save();

                io.to(chatId).emit('receiveMessage', message);
            } catch (error) {
                console.error(error);
            }
        });

        socket.on('editMessage', async ({ chatId, messageId, newContent }) => {
            try {
                const chat = await Chat.findById(chatId);
                const message = chat.messages.id(messageId);

                if (message && (Date.now() - message.timestamp) <= 3 * 60 * 1000) {
                    message.content = newContent;
                    message.edited = true;
                    await chat.save();
                    io.to(chatId).emit('messageEdited', { messageId, newContent });
                }
            } catch (error) {
                console.error(error);
            }
        });

        socket.on('deleteMessage', async ({ chatId, messageId }) => {
            try {
                const chat = await Chat.findById(chatId);
                const message = chat.messages.id(messageId);
                if (message) {
                    message.deleted = true;
                    await chat.save();
                    io.to(chatId).emit('messageDeleted', messageId);
                }
            } catch (error) {
                console.error(error);
            }
        });

        socket.on('deleteChat', async ({ chatId }) => {
            try {
                await Chat.findByIdAndDelete(chatId);
                io.to(chatId).emit('chatDeleted');
            } catch (error) {
                console.error(error);
            }
        });
    });
};