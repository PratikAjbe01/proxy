import User             from '../models/User.js';
import Class            from '../models/Class.js';
import Subject          from '../models/Subject.js';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceLedger  from '../models/AttendanceLedger.js';

// ════════════════════════════════════════
// DASHBOARD
// ════════════════════════════════════════
export const getDashboard = async (req, res) => {
  try {
    const [totalStudents, totalFaculty, totalClasses, totalSubjects, activeSessions] =
      await Promise.all([
        User.countDocuments({ role: 'student', isActive: true }),
        User.countDocuments({ role: 'faculty', isActive: true }),
        Class.countDocuments(),
        Subject.countDocuments(),
        AttendanceSession.countDocuments({ status: 'active' }),
      ]);

    res.json({ success: true, stats: { totalStudents, totalFaculty, totalClasses, totalSubjects, activeSessions } });
  } catch (err) {
    console.error('[getDashboard]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ════════════════════════════════════════
// STUDENTS
// ════════════════════════════════════════
export const getStudents = async (_req, res) => {
  try {
    const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });
    res.json({ success: true, students });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createStudent = async (req, res) => {
  try {
    const { name, email, password, rollNumber, phone, department } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'name, email and password are required' });

    if (await User.findOne({ email }))
      return res.status(409).json({ success: false, message: 'Email already in use' });

    const student = await User.create({ name, email, password, rollNumber, phone, department, role: 'student' });
    res.status(201).json({ success: true, student });
  } catch (err) {
    console.error('[createStudent]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const { name, email, rollNumber, phone, department, isActive, password } = req.body;

    if (password) {
      // Use .save() so pre-save hook hashes the new password
      const student = await User.findById(req.params.id);
      if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
      if (name       !== undefined) student.name       = name;
      if (email      !== undefined) student.email      = email;
      if (rollNumber !== undefined) student.rollNumber = rollNumber;
      if (phone      !== undefined) student.phone      = phone;
      if (department !== undefined) student.department = department;
      if (isActive   !== undefined) student.isActive   = isActive;
      student.password = password;
      await student.save();
      return res.json({ success: true, student });
    }

    const updates = { name, email, rollNumber, phone, department, isActive };
    Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);

    const student = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (err) {
    console.error('[updateStudent]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const student = await User.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    // Remove from all classes
    await Class.updateMany({ students: req.params.id }, { $pull: { students: req.params.id } });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ════════════════════════════════════════
// FACULTY
// ════════════════════════════════════════
export const getFaculty = async (_req, res) => {
  try {
    const faculty = await User.find({ role: 'faculty' }).sort({ createdAt: -1 });
    res.json({ success: true, faculty });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createFaculty = async (req, res) => {
  try {
    const { name, email, password, phone, department } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'name, email and password are required' });

    if (await User.findOne({ email }))
      return res.status(409).json({ success: false, message: 'Email already in use' });

    const faculty = await User.create({ name, email, password, phone, department, role: 'faculty' });
    res.status(201).json({ success: true, faculty });
  } catch (err) {
    console.error('[createFaculty]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateFaculty = async (req, res) => {
  try {
    const { name, email, phone, department, isActive, password } = req.body;

    if (password) {
      const faculty = await User.findById(req.params.id);
      if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
      if (name       !== undefined) faculty.name       = name;
      if (email      !== undefined) faculty.email      = email;
      if (phone      !== undefined) faculty.phone      = phone;
      if (department !== undefined) faculty.department = department;
      if (isActive   !== undefined) faculty.isActive   = isActive;
      faculty.password = password;
      await faculty.save();
      return res.json({ success: true, faculty });
    }

    const updates = { name, email, phone, department, isActive };
    Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);

    const faculty = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
    res.json({ success: true, faculty });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteFaculty = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Faculty deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ════════════════════════════════════════
// SUBJECTS
// ════════════════════════════════════════
export const getSubjects = async (_req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });
    res.json({ success: true, subjects });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createSubject = async (req, res) => {
  try {
    const { name, code, department, credits } = req.body;
    if (!name || !code)
      return res.status(400).json({ success: false, message: 'name and code are required' });

    if (await Subject.findOne({ code: code.toUpperCase() }))
      return res.status(409).json({ success: false, message: 'Subject code already exists' });

    const subject = await Subject.create({ name, code, department, credits });
    res.status(201).json({ success: true, subject });
  } catch (err) {
    console.error('[createSubject]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, subject });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Subject deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ════════════════════════════════════════
// CLASSES
// ════════════════════════════════════════
export const getClasses = async (_req, res) => {
  try {
    const classes = await Class.find()
      .populate('assignments.subject', 'name code')
      .populate('assignments.faculty', 'name email')
      .populate('students', 'name rollNumber email')
      .sort({ createdAt: -1 });
    res.json({ success: true, classes });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createClass = async (req, res) => {
  try {
    // 1. Add 'semester' to the extracted variables
    const { name, semester, section, department, assignments, students } = req.body;
    
    // 2. Validate both required fields
    if (!name || !semester)
      return res.status(400).json({ success: false, message: 'Class name and semester are required' });

    // 3. Pass 'semester' into the database creation
    const cls = await Class.create({
      name, 
      semester, 
      section, 
      department,
      assignments: assignments || [],
      students:    students    || [],
    });

    await cls.populate([
      { path: 'assignments.subject', select: 'name code' },
      { path: 'assignments.faculty', select: 'name email' },
      { path: 'students',            select: 'name rollNumber email' },
    ]);

    res.status(201).json({ success: true, class: cls });
  } catch (err) {
    console.error('[createClass]', err.message);
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
};

export const updateClass = async (req, res) => {
  try {
    const cls = await Class.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignments.subject', 'name code')
      .populate('assignments.faculty', 'name email')
      .populate('students', 'name rollNumber email');
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });
    res.json({ success: true, class: cls });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteClass = async (req, res) => {
  try {
    await Class.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Class deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ════════════════════════════════════════
// ATTENDANCE REPORTS (admin overview)
// ════════════════════════════════════════
export const getAttendanceReports = async (_req, res) => {
  try {
    const ledger = await AttendanceLedger.find()
      .populate('student', 'name rollNumber department')
      .populate('subject', 'name code')
      .populate('class',   'name section')
      .lean();

    const reports = ledger.map((e) => ({
      _id:          e._id,
      studentName:  e.student?.name       || '—',
      rollNumber:   e.student?.rollNumber,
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
    res.status(500).json({ success: false, message: 'Server error' });
  }
};



// POST /api/admin/classes/:id/enroll
export const enrollStudentAdmin = async (req, res) => {
  try {
    const { id: classId } = req.params;
    const { studentId } = req.body;

    // Verify student existence and role
    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const cls = await Class.findByIdAndUpdate(
      classId,
      { $addToSet: { students: studentId } }, // Prevents duplicates
      { new: true }
    ).populate('students', 'name rollNumber email');

    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    res.json({ success: true, message: 'Student enrolled successfully', class: cls });
  } catch (err) {
    console.error('[enrollStudentAdmin]', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};