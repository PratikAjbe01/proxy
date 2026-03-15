import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./models/User.js";
import { Subject } from "./models/Subject.js";
import { Class } from "./models/Class.js";
import connectDB from "./config/db.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // 1. Clear existing data to start fresh
    await User.deleteMany({});
    await Subject.deleteMany({});
    await Class.deleteMany({});
    console.log("🗑️ Database Cleared...");

    // 2. Create Admin, Faculty, and Student
    // (Password hashing is handled by the User model's pre-save hook)
    const admin = await User.create({
      name: "Pratik Admin",
      email: "admin@college.com",
      password: "password123",
      role: "admin",
      isVerified: true
    });

    const faculty = await User.create({
      name: "Dr. Sharma",
      email: "sharma@college.com",
      password: "password123",
      role: "faculty",
      isVerified: true
    });

    const student = await User.create({
      name: "Rahul Kumar",
      email: "rahul@student.com",
      password: "password123",
      role: "student",
      rollNumber: "MCA-2026-01",
      isVerified: true
    });

    // 3. Create a Subject
    const subject = await Subject.create({
      name: "Full Stack Development",
      code: "CS-MERN-01",
      description: "Production grade MERN stack development"
    });

    // 4. Create a Class and link everything
    const testClass = await Class.create({
      name: "MCA Final Year",
      section: "A",
      curriculum: [
        {
          subject: subject._id,
          faculty: faculty._id
        }
      ],
      students: [student._id]
    });

    console.log("-----------------------------------------------");
    console.log("✅ SEEDING COMPLETE");
    console.log(`Class ID: ${testClass._id}`);
    console.log(`Subject ID: ${subject._id}`);
    console.log(`Faculty ID: ${faculty._id}`);
    console.log(`Student ID: ${student._id}`);
    console.log("-----------------------------------------------");
    console.log("Use these IDs in your Beta UI for testing!");

    process.exit();
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedData();