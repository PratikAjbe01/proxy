import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  },
  { _id: false }
);

const classSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    section:     { type: String, trim: true, default: '' },
    department:  { type: String, trim: true },
    assignments: [assignmentSchema],
    students:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export default mongoose.model('Class', classSchema);