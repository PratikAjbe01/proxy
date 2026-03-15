import { AttendanceSession } from "../models/AttendanceSession.js";
import { AttendanceRecord } from "../models/AttendanceRecord.js";
import { Class } from "../models/Class.js";

export const markAttendance = async (req, res) => {
  try {
    const { sessionId, qrToken } = req.body;
    const studentId = req.user._id;

    // 1. ATOMIC VALIDATION: Fetch the session and check if it's active
    const session = await AttendanceSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found." });
    }

    if (!session.isActive) {
      return res.status(400).json({ success: false, message: "Attendance session has ended." });
    }

    // 2. TOKEN & EXPIRY CHECK
    // Using a 2-second 'grace period' to account for network latency
    const now = new Date();
    const gracePeriod = 2000; // 2 seconds
    if (session.activeToken !== qrToken || now > (new Date(session.tokenExpiry).getTime() + gracePeriod)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid or expired QR code. Please scan the newly generated code." 
      });
    }

    // 3. ENROLLMENT CHECK: Ensure student is actually in the class assigned to this session
    const isEnrolled = await Class.findOne({
      _id: session.class,
      students: studentId
    });

    if (!isEnrolled) {
      return res.status(403).json({ 
        success: false, 
        message: "Access Denied: You are not enrolled in this class." 
      });
    }

    // 4. ATOMIC WRITE: Create the record
    // The unique index { student: 1, session: 1 } prevents duplicates automatically
    const newRecord = await AttendanceRecord.create({
      student: studentId,
      session: sessionId,
      timestamp: now
    });
    const populatedRecord = await AttendanceRecord.findById(newRecord._id)
      .populate('student', 'name rollNumber');
      const io = req.app.get("socketio");
      if (io) {
      io.to(sessionId).emit("attendance-marked", { 
        name: populatedRecord.student.name, 
        rollNumber: populatedRecord.student.rollNumber,
        time: new Date().toLocaleTimeString()
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: "Attendance marked successfully! ✅",
      data: newRecord 
    });

  } catch (error) {
    // Handle Duplicate Key Error (MongoDB Code 11000)
    if (error.code === 11000) {
      return res.status(409).json({ 
        success: false, 
        message: "Attendance already marked for this session." 
      });
    }

    console.error("Critical Attendance Error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error during marking." 
    });
  }
};