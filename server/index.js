// server.js
import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from 'cookie-parser';
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import { Server } from "socket.io";
import crypto from "crypto";
import { AttendanceSession } from "./models/AttendanceSession.js";
import studentRoutes from "./routes/studentRoutes.js";
dotenv.config();

connectDB();
const app = express();
// Create HTTP server (required for Socket.io later)
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Adjust for production
    methods: ["GET", "POST"]
  }
});
app.set("socketio", io);
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("join-session", (sessionId) => {
    socket.join(sessionId);
    console.log(`User joined session room: ${sessionId}`);
  });

  socket.on("start-attendance", async ({ sessionId }) => {
    const generateAndEmit = async () => {
      const session = await AttendanceSession.findById(sessionId);
      if (!session || !session.isActive) return false;

      const newToken = crypto.randomBytes(16).toString("hex");
      const expiry = new Date(Date.now() + 20000);

      await AttendanceSession.findByIdAndUpdate(sessionId, {
        activeToken: newToken,
        tokenExpiry: expiry
      });

      io.to(sessionId).emit("update-qr", { token: newToken });
      return true;
    };

    // 1. Run immediately so the first QR appears instantly
    const isStarted = await generateAndEmit();

    // 2. Start the 20-second cycle only if the session is valid
    if (isStarted) {
      const intervalId = setInterval(async () => {
        const stillActive = await generateAndEmit();
        if (!stillActive) {
          clearInterval(intervalId);
        }
      }, 20000);

      // Clean up if the socket disconnects
      socket.on("disconnect", () => clearInterval(intervalId));
    }
  });
});
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "API is running smoothly" });
});
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/student", studentRoutes);
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
}

export { app };
