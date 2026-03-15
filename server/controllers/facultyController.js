import { Class } from "../models/Class.js";
import { AttendanceSession } from "../models/AttendanceSession.js";
import { AttendanceRecord } from "../models/AttendanceRecord.js";
import { Attendance } from "../models/Attendance.js";
export const getFacultyClasses = async (req, res) => {
  try {
    const facultyId = req.user._id;

    // Find all classes where this faculty member is mentioned in the curriculum
    const assignedClasses = await Class.find({
      "curriculum.faculty": facultyId
    })
    .populate("curriculum.subject", "name code")
    .select("name section curriculum");

    // Filter the curriculum in each class to only show subjects taught by THIS faculty
    const formattedData = assignedClasses.map(cls => ({
      classId: cls._id,
      className: `${cls.name} - ${cls.section}`,
      subjects: cls.curriculum
        .filter(item => item.faculty.toString() === facultyId.toString())
        .map(item => item.subject)
    }));

    res.status(200).json({ success: true, assignedClasses: formattedData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
export const startAttendanceSession = async (req, res) => {
  try {
    const { classId, subjectId } = req.body;
    const facultyId = req.user._id;

    // Close any previous active sessions for this teacher/class/subject
    await AttendanceSession.updateMany(
      { faculty: facultyId, class: classId, subject: subjectId },
      { isActive: false }
    );

    const session = await AttendanceSession.create({
      class: classId,
      subject: subjectId,
      faculty: facultyId,
      activeToken: "initial_token", // Will be updated by socket
      tokenExpiry: new Date(Date.now() + 20000)
    });

    res.status(201).json({ success: true, sessionId: session._id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
export const endSession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    
    // 1. Deactivate the session
    const session = await AttendanceSession.findByIdAndUpdate(
      sessionId, 
      { isActive: false }, 
      { new: true }
    );

    // 2. Fetch all students who scanned for this session
    const scannedRecords = await AttendanceRecord.find({ session: sessionId });
    
    // 3. Format records for your 'Attendance' summary model
    const recordsForLedger = scannedRecords.map(rec => ({
      student: rec.student,
      status: 'Present'
    }));

    // 4. Upsert into your permanent Attendance ledger
    await Attendance.findOneAndUpdate(
      { 
        class: session.class, 
        subject: session.subject, 
        faculty: session.faculty,
        date: { $gte: new Date().setHours(0,0,0,0) } // Same day
      },
      { $set: { records: recordsForLedger } },
      { upsert: true }
    );

    res.status(200).json({ success: true, message: "Session closed and ledger updated." });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};