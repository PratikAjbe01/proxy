import crypto            from 'crypto';
import AttendanceSession from '../models/AttendanceSession.js';

// ── Singleton IO reference ──────────────────────────────
let _io = null;

export const getIO = () => _io;

// ── Per-session QR refresh intervals ───────────────────
// Map<sessionId (string), NodeJS.Timeout>
const sessionIntervals = new Map();

export const stopSessionInterval = (sessionId) => {
  if (sessionIntervals.has(sessionId)) {
    clearInterval(sessionIntervals.get(sessionId));
    sessionIntervals.delete(sessionId);
    console.log(`[Socket] Stopped QR interval for session ${sessionId}`);
  }
};

// ── Generate a new token, persist it, emit to room ──────
const refreshQRToken = async (io, sessionId) => {
  try {
    const token     = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 25 * 1000);   // 25s (5s grace)

    await AttendanceSession.findByIdAndUpdate(sessionId, {
      currentToken:   token,
      tokenExpiresAt: expiresAt,
    });

    io.to(`session-${sessionId}`).emit('qr-refresh', {
      sessionId,
      qrToken:    token,
      expiresAt:  expiresAt.toISOString(),
      // Frontend encodes { sessionId, qrToken } into the QR image
    });
  } catch (err) {
    console.error(`[Socket] refreshQRToken error for ${sessionId}:`, err.message);
    stopSessionInterval(sessionId);
  }
};

// ── Start a QR refresh loop for a session ───────────────
const startSessionInterval = (io, sessionId) => {
  if (sessionIntervals.has(sessionId)) return;   // already running

  // Immediate first refresh
  refreshQRToken(io, sessionId);

  const interval = setInterval(() => refreshQRToken(io, sessionId), 20 * 1000);
  sessionIntervals.set(sessionId, interval);
  console.log(`[Socket] Started QR interval for session ${sessionId}`);
};

// ── Main init ────────────────────────────────────────────
export const initSocket = (io) => {
  _io = io;

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // ────────────────────────────────────────────────────
    // Faculty joins a session room and starts QR loop
    //  emit: join-session  { sessionId }
    // ────────────────────────────────────────────────────
    socket.on('join-session', async ({ sessionId } = {}) => {
      if (!sessionId) return;
      try {
        const session = await AttendanceSession.findById(sessionId);
        if (!session) {
          socket.emit('session-error', { message: 'Session not found' });
          return;
        }
        if (session.status !== 'active') {
          socket.emit('session-error', { message: 'Session is not active' });
          return;
        }

        socket.join(`session-${sessionId}`);
        console.log(`[Socket] ${socket.id} joined room session-${sessionId}`);

        startSessionInterval(io, sessionId);

        // Immediately send the current attendee list so faculty dashboard
        // hydrates correctly on reconnect
        const attendees = session.attendees.map((a) => ({
          studentId: a.student.toString(),
          time:      a.markedAt?.toLocaleTimeString('en-IN', {
            hour: '2-digit', minute: '2-digit', hour12: true,
          }),
        }));
        socket.emit('session-joined', {
          sessionId,
          attendeeCount: attendees.length,
          attendees,
        });
      } catch (err) {
        console.error('[Socket] join-session error:', err.message);
        socket.emit('session-error', { message: 'Failed to join session' });
      }
    });

    // ────────────────────────────────────────────────────
    // Student joins a session room to receive QR refreshes
    //  emit: watch-session  { sessionId }
    // ────────────────────────────────────────────────────
    socket.on('watch-session', async ({ sessionId } = {}) => {
      if (!sessionId) return;
      try {
        const session = await AttendanceSession.findById(sessionId).select('status currentToken tokenExpiresAt');
        if (!session || session.status !== 'active') {
          socket.emit('session-error', { message: 'Session not found or inactive' });
          return;
        }

        socket.join(`session-${sessionId}`);

        // Send the current token immediately so the student doesn't wait 20s
        if (session.currentToken && new Date() < new Date(session.tokenExpiresAt)) {
          socket.emit('qr-refresh', {
            sessionId,
            qrToken:   session.currentToken,
            expiresAt: session.tokenExpiresAt,
          });
        }
      } catch (err) {
        console.error('[Socket] watch-session error:', err.message);
      }
    });

    // ────────────────────────────────────────────────────
    // Faculty manually stops QR (before calling endSession API)
    //  emit: stop-session  { sessionId }
    // ────────────────────────────────────────────────────
    socket.on('stop-session', ({ sessionId } = {}) => {
      if (!sessionId) return;
      stopSessionInterval(sessionId);
      io.to(`session-${sessionId}`).emit('session-stopped', { sessionId });
    });

    // ────────────────────────────────────────────────────
    // Leave a room explicitly
    //  emit: leave-session  { sessionId }
    // ────────────────────────────────────────────────────
    socket.on('leave-session', ({ sessionId } = {}) => {
      if (!sessionId) return;
      socket.leave(`session-${sessionId}`);
    });

    // ────────────────────────────────────────────────────
    // Disconnect
    // ────────────────────────────────────────────────────
    socket.on('disconnect', (reason) => {
      console.log(`[Socket] Client disconnected: ${socket.id} — ${reason}`);
    });
  });
};