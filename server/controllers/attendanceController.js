import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceLedger  from '../models/AttendanceLedger.js';
import User              from '../models/User.js';
import { getIO }         from '../socket/socketHandler.js';

// ──────────────────────────────────────────
// POST /api/attendance/mark
// body: { sessionId, qrToken }
// ──────────────────────────────────────────
export const markAttendance = async (req, res) => {
  try {
    const { sessionId, qrToken } = req.body;
    const studentId = req.user._id;

    if (!sessionId || !qrToken)
      return res.status(400).json({ success: false, message: 'sessionId and qrToken are required' });

    const session = await AttendanceSession.findById(sessionId)
      .populate('subject', 'name code')
      .populate('class',   'name students');

    if (!session)
      return res.status(404).json({ success: false, message: 'Session not found' });

    if (session.status !== 'active')
      return res.status(400).json({ success: false, message: 'This session has already ended' });

    // ── 1. Validate QR token ──────────────────
    if (!session.currentToken || session.currentToken !== qrToken)
      return res.status(400).json({ success: false, message: 'Invalid QR code. Please scan the latest QR code shown on screen.' });

    if (!session.tokenExpiresAt || new Date() > new Date(session.tokenExpiresAt))
      return res.status(400).json({ success: false, message: 'QR code has expired. Wait for the next refresh.' });

    // ── 2. Check enrolment ────────────────────
    const isEnrolled = session.class?.students?.some(
      (id) => id.toString() === studentId.toString()
    );
    if (!isEnrolled)
      return res.status(403).json({ success: false, message: 'You are not enrolled in this class' });

    // ── 3. Duplicate check ────────────────────
    const alreadyMarked = session.attendees.some(
      (a) => a.student.toString() === studentId.toString()
    );
    if (alreadyMarked)
      return res.status(409).json({ success: false, message: 'Attendance already marked for this session' });

    // ── 4. Save attendance ────────────────────
    const markedAt = new Date();
    session.attendees.push({ student: studentId, markedAt });
    await session.save();

    // ── 5. Update ledger (attended count) ─────
    await AttendanceLedger.findOneAndUpdate(
      { student: studentId, subject: session.subject._id, class: session.class._id },
      {
        $inc:        { attended: 1 },
        $setOnInsert: { totalClasses: 0 },
      },
      { upsert: true, new: true }
    );

    // ── 6. Real-time notification to faculty ──
    const student = await User.findById(studentId).select('name rollNumber');
    const io = getIO();
    if (io) {
      io.to(`session-${sessionId}`).emit('attendance-marked', {
        studentId:  studentId.toString(),
        name:       student?.name       || '—',
        rollNumber: student?.rollNumber || '—',
        time: markedAt.toLocaleTimeString('en-IN', {
          hour: '2-digit', minute: '2-digit', hour12: true,
        }),
      });
    }

    res.json({ success: true, message: 'Attendance marked successfully!' });
  } catch (err) {
    console.error('[markAttendance]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};