import { Subject } from "../models/Subject.js";
import { Class } from "../models/Class.js";
import { User } from "../models/User.js";

// 1. Create a global subject (e.g., Computer Architecture)
export const createSubject = async (req, res) => {
  try {
    const { name, code } = req.body;
    const subject = await Subject.create({ name, code });
    res.status(201).json({ success: true, subject });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// 2. Create a Class and assign Faculty to specific Subjects
export const createClass = async (req, res) => {
  try {
    const { name, section, curriculum } = req.body; 
    // curriculum: [{ subject: ID, faculty: ID }]
    const newClass = await Class.create({ name, section, curriculum });
    res.status(201).json({ success: true, data: newClass });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// 3. Fetch all students to add to a class (Utility)
export const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email rollNumber');
    res.status(200).json({ success: true, students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};