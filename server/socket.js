// backend/socket.js
module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('A user connected:', socket.id);

        socket.on('joinChat', ({ chatId, userId }) => {
            socket.join(chatId);
            console.log(`${userId} joined chat ${chatId}`);
        });

        socket.on('sendMessage', (message) => {
            io.to(message.chatId).emit('receiveMessage', message);
        });

        socket.on('editMessage', ({ messageId, newContent, chatId }) => {
            io.to(chatId).emit('messageEdited', { messageId, newContent });
        });

        socket.on('deleteMessage', ({ messageId, chatId }) => {
            io.to(chatId).emit('messageDeleted', messageId);
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};