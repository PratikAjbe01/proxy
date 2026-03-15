import mongoose from "mongoose";

const classSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., "Grade 10"
  section: { type: String, required: true }, // e.g., "A"
  
  // This array links which teacher teaches which subject in THIS class
  curriculum: [
    {
      subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
      faculty: { type: mongoose.Schema.Types.ObjectId, ref: "User" } 
    }
  ],
  
  // List of students officially enrolled in this class section
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

// Ensure you can't have two "Grade 10-A"s
classSchema.index({ name: 1, section: 1 }, { unique: true });

export const Class = mongoose.model("Class", classSchema);