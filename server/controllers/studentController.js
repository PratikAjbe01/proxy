import AttendanceLedger  from '../models/AttendanceLedger.js';
import AttendanceSession from '../models/AttendanceSession.js';

// ──────────────────────────────────────────
// GET /api/student/dashboard
// ──────────────────────────────────────────
// Get stats for the Student Dashboard
export const getDashboardData = async (req, res) => {
  try {
    const studentId = req.user._id;

    // 1. Get all ledgers for this student (Cumulative)
    const ledgers = await AttendanceLedger.find({ student: studentId })
      .populate('subject', 'name code')
      .populate('class', 'name section');

    let totalClasses = 0;
    let attendedClasses = 0;
    
    ledgers.forEach(l => {
      totalClasses += l.totalClasses;
      attendedClasses += l.attended;
    });

    const percentage = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;

    // 2. Get the 5 most recent marked sessions
    const recentSessions = await AttendanceSession.find({ 
      'attendees.student': studentId 
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('subject', 'name code')
    .lean();

    res.json({
      success: true,
      stats: {
        totalClasses,
        attendedClasses,
        percentage,
        enrolledSubjects: ledgers.length,
        lastAttendance: recentSessions[0]?.createdAt || null
      },
      recentSessions: recentSessions.map(s => ({
        _id: s._id,
        subjectName: s.subject?.name,
        date: s.date,
        status: 'Present'
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ──────────────────────────────────────────
// GET /api/student/attendance-history
// ──────────────────────────────────────────
export const getAttendanceHistory = async (req, res) => {
  try {
    const studentId = req.user._id;

    const sessions = await AttendanceSession.find({
      'attendees.student': studentId,
      status: 'completed',
    })
      .populate('subject', 'name code')
      .populate('class',   'name section')
      .populate('faculty', 'name')
      .sort({ startTime: -1 })
      .lean();

    const history = sessions.map((session) => {
      const record = session.attendees.find(
        (a) => a.student?.toString() === studentId.toString()
      );
      return {
        _id:         session._id,
        subject:     session.subject?.name || '—',
        subjectCode: session.subject?.code,
        class:       `${session.class?.name || ''} ${session.class?.section || ''}`.trim(),
        faculty:     session.faculty?.name  || '—',
        date:        session.date,
        startTime:   session.startTime,
        markedAt:    record?.markedAt,
        status:      'Present',
      };
    });

    res.json({ success: true, history });
  } catch (err) {
    console.error('[getAttendanceHistory]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};