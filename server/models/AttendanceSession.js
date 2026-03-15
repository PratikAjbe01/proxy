import mongoose from "mongoose";

const attendanceSessionSchema = new mongoose.Schema({
  class: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  activeToken: { type: String }, // The 20-second dynamic token
  tokenExpiry: { type: Date },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export const AttendanceSession = mongoose.model("AttendanceSession", attendanceSessionSchema);