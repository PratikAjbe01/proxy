import mongoose from 'mongoose';

const attendeeSchema = new mongoose.Schema(
  {
    student:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    markedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    faculty:        { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
    subject:        { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    class:          { type: mongoose.Schema.Types.ObjectId, ref: 'Class',   required: true },
    date:           { type: String, required: true },      // "YYYY-MM-DD"
    startTime:      { type: Date,   default: Date.now },
    endTime:        { type: Date },
    status:         { type: String, enum: ['active', 'completed'], default: 'active' },
    attendees:      [attendeeSchema],
    // QR token fields — updated every 20s by socket handler
    currentToken:   { type: String, default: null },
    tokenExpiresAt: { type: Date,   default: null },
  },
  { timestamps: true }
);

export default mongoose.model('AttendanceSession', sessionSchema);