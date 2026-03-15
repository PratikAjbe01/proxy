import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  class: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: Date, required: true, default: Date.now },
  
  records: [
    {
      student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      status: { 
        type: String, 
        enum: ['Present', 'Absent', 'Late'], 
        default: 'Present' 
      }
    }
  ]
}, { timestamps: true });

// Prevent duplicate attendance for the same class, subject, and day
attendanceSchema.index({ class: 1, subject: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model("Attendance", attendanceSchema);