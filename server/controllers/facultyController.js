import Class             from '../models/Class.js';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceLedger  from '../models/AttendanceLedger.js';
import { stopSessionInterval } from '../socket/socketHandler.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';

// ──────────────────────────────────────────
// GET /api/faculty/classes
// ──────────────────────────────────────────
export const getFacultyClasses = async (req, res) => {
  try {
    const classes = await Class.find({ 'assignments.faculty': req.user._id })
      .populate('assignments.subject', 'name code')
      .lean();

    const assignedClasses = classes.map((cls) => {
      const mySubjects = cls.assignments
        .filter((a) => a.faculty.toString() === req.user._id.toString())
        .map((a) => a.subject);      // already populated: { _id, name, code }

      return {
        classId:      cls._id,
        className:    `${cls.name}${cls.section ? ' - ' + cls.section : ''}`,
        department:   cls.department,
        subjects:     mySubjects,
        studentCount: cls.students?.length || 0,
      };
    });

    res.json({ success: true, assignedClasses });
  } catch (err) {
    console.error('[getFacultyClasses]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ──────────────────────────────────────────
// POST /api/faculty/start-session
// body: { classId, subjectId }
// ──────────────────────────────────────────
export const startSession = async (req, res) => {
  try {
    const { classId, subjectId } = req.body;
    if (!classId || !subjectId)
      return res.status(400).json({ success: false, message: 'classId and subjectId are required' });

    // Verify this faculty is assigned to this subject in this class
    const cls = await Class.findOne({
      _id: classId,
      assignments: { $elemMatch: { faculty: req.user._id, subject: subjectId } },
    });
    if (!cls)
      return res.status(403).json({ success: false, message: 'Not authorized for this class/subject combination' });

    // Prevent duplicate active sessions
    const existing = await AttendanceSession.findOne({
      faculty: req.user._id,
      class:   classId,
      subject: subjectId,
      status:  'active',
    });
    if (existing)
      return res.status(409).json({
        success:   false,
        message:   'An active session already exists for this class/subject',
        sessionId: existing._id,
      });

    const session = await AttendanceSession.create({
      faculty:   req.user._id,
      class:     classId,
      subject:   subjectId,
      date:      new Date().toISOString().split('T')[0],
      startTime: new Date(),
      status:    'active',
    });

    res.status(201).json({ success: true, session });
  } catch (err) {
    console.error('[startSession]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ──────────────────────────────────────────
// POST /api/faculty/end-session
// body: { sessionId }
// ──────────────────────────────────────────
export const endSession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId)
      return res.status(400).json({ success: false, message: 'sessionId is required' });

    const session = await AttendanceSession.findById(sessionId)
      .populate('class', 'students');

    if (!session)
      return res.status(404).json({ success: false, message: 'Session not found' });
    if (session.faculty.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    if (session.status === 'completed')
      return res.json({ success: true, message: 'Session already ended' });

    // Mark session as completed
    session.status         = 'completed';
    session.endTime        = new Date();
    session.currentToken   = null;
    session.tokenExpiresAt = null;
    await session.save();

    // Stop QR generation interval
    stopSessionInterval(sessionId.toString());

    // Increment totalClasses in ledger for all enrolled students
    const enrolledStudents = session.class?.students || [];
    if (enrolledStudents.length > 0) {
      await AttendanceLedger.bulkWrite(
        enrolledStudents.map((studentId) => ({
          updateOne: {
            filter: { student: studentId, subject: session.subject, class: session.class._id },
            update: {
              $inc: { totalClasses: 1 },
              $setOnInsert: { attended: 0 },
            },
            upsert: true,
          },
        }))
      );
    }

    res.json({ success: true, message: 'Session ended and attendance records updated' });
  } catch (err) {
    console.error('[endSession]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ──────────────────────────────────────────
// GET /api/faculty/sessions
// ──────────────────────────────────────────
// Update this function in your facultyController.js
export const getFacultySessions = async (req, res) => {
  try {
    const sessions = await AttendanceSession.find({ faculty: req.user._id })
      .populate('subject', 'name code')
      .populate('class', 'name section')
      .populate('attendees.student', 'name rollNumber email department') // Added student details
      .sort({ createdAt: -1 })
      .lean();

    // Map time formatting for the frontend
    const result = sessions.map((s) => ({
      ...s,
      attendeeCount: s.attendees?.length || 0,
      attendees: s.attendees.map(a => ({
        ...a,
        markedAtTime: a.markedAt ? new Date(a.markedAt).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit'
        }) : '—'
      }))
    }));

    res.json({ success: true, sessions: result });
  } catch (err) {
    console.error('[getFacultySessions]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ──────────────────────────────────────────
// GET /api/faculty/reports
// ──────────────────────────────────────────
export const getFacultyReports = async (req, res) => {
  try {
    const classes  = await Class.find({ 'assignments.faculty': req.user._id }).select('_id');
    const classIds = classes.map((c) => c._id);

    const ledger = await AttendanceLedger.find({ class: { $in: classIds } })
      .populate('student', 'name rollNumber email department')
      .populate('subject', 'name code')
      .populate('class',   'name section')
      .lean();

    const reports = ledger.map((e) => ({
      _id:          e._id,
      studentName:  e.student?.name       || '—',
      rollNumber:   e.student?.rollNumber,
      email:        e.student?.email,
      department:   e.student?.department,
      subject:      e.subject?.name       || '—',
      subjectCode:  e.subject?.code,
      className:    `${e.class?.name || ''} ${e.class?.section || ''}`.trim(),
      attended:     e.attended     || 0,
      totalClasses: e.totalClasses || 0,
      percentage:   e.totalClasses > 0 ? Math.round((e.attended / e.totalClasses) * 100) : 0,
    }));

    res.json({ success: true, reports });
  } catch (err) {
    console.error('[getFacultyReports]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getFacultyClassById = async (req, res) => {
  try {
    const cls = await Class.findOne({
      _id: req.params.id,
      "assignments.faculty": req.user._id,
    })
      .populate("assignments.subject", "name code")
      .populate("assignments.faculty", "name email")
      .populate("students", "name rollNumber email department");

    if (!cls)
      return res.status(404).json({ success: false, message: "Class not found or access denied" });

    res.json({ success: true, class: cls });
  } catch (err) {
    console.error("[getFacultyClassById]", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─────────────────────────────────────────────────────
// POST /api/faculty/my-classes
// body: { name, section, department, subjectId }
// Faculty creates their own class and is auto-assigned
// ─────────────────────────────────────────────────────
export const createFacultyClass = async (req, res) => {
  try {
    const { name, section, department, subjectId } = req.body;

    if (!name)
      return res.status(400).json({ success: false, message: "Class name is required" });
    if (!subjectId)
      return res.status(400).json({ success: false, message: "subjectId is required" });

    const subject = await Subject.findById(subjectId);
    if (!subject)
      return res.status(404).json({ success: false, message: "Subject not found" });

    const cls = await Class.create({
      name,
      section:     section    || "",
      department:  department || req.user.department || "",
      // Auto-assign the logged-in faculty to the chosen subject
      assignments: [{ subject: subjectId, faculty: req.user._id }],
      students:    [],
    });

    await cls.populate([
      { path: "assignments.subject", select: "name code" },
      { path: "assignments.faculty", select: "name email" },
    ]);

    res.status(201).json({ success: true, class: cls });
  } catch (err) {
    console.error("[createFacultyClass]", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─────────────────────────────────────────────────────
// PUT /api/faculty/my-classes/:id
// body: { name, section, department }  (not assignments)
// ─────────────────────────────────────────────────────
export const updateFacultyClass = async (req, res) => {
  try {
    const cls = await Class.findOne({
      _id: req.params.id,
      "assignments.faculty": req.user._id,
    });
    if (!cls)
      return res.status(404).json({ success: false, message: "Class not found or access denied" });

    const { name, section, department } = req.body;
    if (name       !== undefined) cls.name       = name;
    if (section    !== undefined) cls.section    = section;
    if (department !== undefined) cls.department = department;

    await cls.save();
    await cls.populate([
      { path: "assignments.subject", select: "name code" },
      { path: "assignments.faculty", select: "name email" },
      { path: "students",            select: "name rollNumber email" },
    ]);

    res.json({ success: true, class: cls });
  } catch (err) {
    console.error("[updateFacultyClass]", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─────────────────────────────────────────────────────
// DELETE /api/faculty/my-classes/:id
// ─────────────────────────────────────────────────────
export const deleteFacultyClass = async (req, res) => {
  try {
    const cls = await Class.findOne({
      _id: req.params.id,
      "assignments.faculty": req.user._id,
    });
    if (!cls)
      return res.status(404).json({ success: false, message: "Class not found or access denied" });

    await Class.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Class deleted successfully" });
  } catch (err) {
    console.error("[deleteFacultyClass]", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─────────────────────────────────────────────────────
// POST /api/faculty/my-classes/:id/students
// body: { studentId }
// ─────────────────────────────────────────────────────
export const addStudentToClass = async (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId)
      return res.status(400).json({ success: false, message: "studentId is required" });

    const cls = await Class.findOne({
      _id: req.params.id,
      "assignments.faculty": req.user._id,
    });
    if (!cls)
      return res.status(404).json({ success: false, message: "Class not found or access denied" });

    const student = await User.findOne({ _id: studentId, role: "student" });
    if (!student)
      return res.status(404).json({ success: false, message: "Student not found" });

    // Prevent duplicate enrollment
    if (cls.students.some((s) => s.toString() === studentId)) {
      return res.status(409).json({ success: false, message: "Student is already enrolled in this class" });
    }

    cls.students.push(studentId);
    await cls.save();
    await cls.populate("students", "name rollNumber email department");

    res.json({ success: true, message: "Student added successfully", students: cls.students });
  } catch (err) {
    console.error("[addStudentToClass]", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─────────────────────────────────────────────────────
// DELETE /api/faculty/my-classes/:id/students/:studentId
// ─────────────────────────────────────────────────────
// Remove student from a SPECIFIC session (Session Correction)
export const removeStudentFromSession = async (req, res) => {
  try {
    const { sessionId, studentId } = req.params;

    // 1. Find session and remove student from attendees array
    const session = await AttendanceSession.findOneAndUpdate(
      { _id: sessionId, faculty: req.user._id },
      { $pull: { attendees: { student: studentId } } },
      { new: true }
    );

    if (!session) return res.status(404).json({ success: false, message: "Session not found" });

    // 2. Decrement the student's "attended" count in the Ledger
    await AttendanceLedger.updateOne(
      { student: studentId, subject: session.subject, class: session.class },
      { $inc: { attended: -1 } }
    );

    res.json({ success: true, message: "Attendance voided for this student" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─────────────────────────────────────────────────────
// GET /api/faculty/subjects  — for "create class" dropdown
// ─────────────────────────────────────────────────────
export const getFacultySubjects = async (_req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 }).select("name code department");
    res.json({ success: true, subjects });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─────────────────────────────────────────────────────
// GET /api/faculty/students  — for "add student" dropdown
// ─────────────────────────────────────────────────────
export const getAllStudentsForFaculty = async (_req, res) => {
  try {
    const students = await User.find({ role: "student", isActive: true })
      .sort({ name: 1 })
      .select("name rollNumber email department");
    res.json({ success: true, students });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// POST /api/faculty/my-classes/:id/students
export const addStudentToClassFaculty = async (req, res) => {
  try {
    const { id: classId } = req.params;
    const { studentId } = req.body;

    // 1. Verify this faculty is actually assigned to this class
    const cls = await Class.findOne({ 
      _id: classId, 
      'assignments.faculty': req.user._id 
    });
    
    if (!cls) return res.status(403).json({ 
      success: false, 
      message: 'Not authorized to manage this class' 
    });

    // 2. Verify student exists
    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    // 3. Add student using addToSet to ensure uniqueness
    cls.students.addToSet(studentId);
    await cls.save();

    res.json({ success: true, message: 'Student added to class successfully' });
  } catch (err) {
    console.error('[addStudentToClassFaculty]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};