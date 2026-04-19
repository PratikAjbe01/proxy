import express       from 'express';
import http          from 'http';
import { Server }    from 'socket.io';
import cors          from 'cors';
import dotenv        from 'dotenv';
import connectDB     from './config/db.js';
import { initSocket } from './socket/socketHandler.js';

import authRoutes       from './routes/authRoutes.js';
import adminRoutes      from './routes/adminRoutes.js';
import facultyRoutes    from './routes/facultyRoutes.js';
import studentRoutes    from './routes/studentRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';

dotenv.config();
connectDB();

const app    = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin:      process.env.CLIENT_URL || 'http://localhost:5173',
    methods:     ['GET', 'POST'],
    credentials: true,
  },
});

initSocket(io);

// ── Middleware ──────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:5173",
  "http://10.216.132.136:5173"
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/admin',      adminRoutes);
app.use('/api/faculty',    facultyRoutes);
app.use('/api/student',    studentRoutes);
app.use('/api/attendance', attendanceRoutes);

// Health check
app.get('/api/health', (_req, res) =>
  res.json({ success: true, message: 'Server is running', timestamp: new Date() })
);

// 404
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[GlobalError]', err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});


const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server is live on port ${PORT}`);
});