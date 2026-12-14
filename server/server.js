const express      = require('express');
const http         = require('http');
const dotenv       = require('dotenv');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const { Server }   = require('socket.io');

dotenv.config();

const ConnectDB       = require('./utils/DB');
const AuthRouter      = require('./routes/AuthRouter.js');
const AdminRouter     = require('./routes/adminRoutes.js');
const AdminUserRouter = require('./routes/adminUserRoutes.js');
const UserRouter      = require('./routes/UserRouter.js');
const OrderRouter     = require('./routes/Order.js');
const chatRoutes      = require('./routes/Chat.js');
const socketHandler   = require('./socket');

const app    = express();
const server = http.createServer(app);

const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['http://localhost:5173', 'http://localhost:4173'];

const corsOptions = {
    origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));

ConnectDB();

const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

app.set('io', io);
socketHandler(io);

require('./cronJobs.js');

app.use('/auth',        AuthRouter);
app.use('/admin',       AdminRouter);
app.use('/admin/user',  AdminUserRouter);
app.use('/api/users',   UserRouter);
app.use('/api/orders',  OrderRouter);
app.use('/api/chat',    chatRoutes);

app.use((err, req, res, next) => {
    if (err.message?.startsWith('CORS:')) {
        return res.status(403).json({ message: err.message });
    }
    console.error(err);
    return res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
