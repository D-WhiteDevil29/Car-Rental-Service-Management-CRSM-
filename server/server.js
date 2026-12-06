// backend/server.js
const express = require('express');
const path = require('path');
const ConnectDB = require('./utils/DB');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const AuthRouter = require('./routes/AuthRouter.js');
const AdminRouter = require('./routes/adminRoutes.js');
const AdminUserRouter = require('./routes/adminUserRoutes.js');
const OrderRouter = require('./routes/Order.js');
const chatRoutes = require('./routes/Chat.js');
const { Server } = require('socket.io');
const socketHandler = require('./socket');
const http = require('http');


const app = express();
dotenv.config();

// Create HTTP server for Socket.IO
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

require('./cronJobs.js');

// Middleware
app.use(
    cors({
        origin: '*',
        credentials: true,
    })
);
app.use(cookieParser());
app.use(express.json());

// Connect to MongoDB
ConnectDB();

// Routes
app.use('/auth', AuthRouter);
app.use('/admin', AdminRouter);
app.use('/api/chat', chatRoutes); // Changed to /api/chat to match frontend
app.use('/api/orders', OrderRouter);
app.use('/admin/user', AdminUserRouter);

// Socket.IO handler
socketHandler(io);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});