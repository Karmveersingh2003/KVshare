require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const xssClean = require('xss-clean');

const connectDB = require('./config/db');
const roomRoutes = require('./routes/rooms');
const fileRoutes = require('./routes/files');
const messageRoutes = require('./routes/messages');
const errorHandler = require('./middleware/errorHandler');
const initSocket = require('./sockets/socketHandler');
const cleanupExpiredRooms = require('./utils/cleanup');
const { setIO } = require('./controllers/fileController');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || '*', methods: ['GET', 'POST'] },
});

connectDB();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(compression());
app.use(xssClean());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { success: false, message: 'Too many requests, slow down.' },
  })
);

app.use('/api/rooms', roomRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/messages', messageRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

initSocket(io);
setIO(io);

// Cleanup every hour
setInterval(cleanupExpiredRooms, 60 * 60 * 1000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
