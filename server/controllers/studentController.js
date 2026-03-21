import AttendanceLedger  from '../models/AttendanceLedger.js';
import AttendanceSession from '../models/AttendanceSession.js';

// ──────────────────────────────────────────
// GET /api/student/dashboard
// ──────────────────────────────────────────
export const getDashboardData = async (req, res) => {
  try {
    const studentId = req.user._id;

    const ledger = await AttendanceLedger.find({ student: studentId })
      .populate('subject', 'name code')
      .populate('class',   'name section')
      .lean();

    const totalClasses  = ledger.reduce((s, l) => s + (l.totalClasses || 0), 0);
    const totalAttended = ledger.reduce((s, l) => s + (l.attended     || 0), 0);

    const subjectBreakdown = ledger.map((e) => ({
      subject:      e.subject?.name || '—',
      subjectCode:  e.subject?.code,
      className:    `${e.class?.name || ''} ${e.class?.section || ''}`.trim(),
      attended:     e.attended     || 0,
      totalClasses: e.totalClasses || 0,
      percentage:   e.totalClasses > 0 ? Math.round((e.attended / e.totalClasses) * 100) : 0,
    }));

    res.json({
      success: true,
      data: {
        studentName:        req.user.name,
        rollNumber:         req.user.rollNumber,
        department:         req.user.department,
        overallPercentage:  totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0,
        totalAttended,
        totalClasses,
        subjectBreakdown,
      },
    });
  } catch (err) {
    console.error('[getDashboardData]', err.message);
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