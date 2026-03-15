// server/models/User.js
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'admin', 'faculty'],
      default: 'student',
    },
    // Specific to Students
    rollNumber: {
      type: String,
      sparse: true, // Allows null/undefined but keeps it unique if provided
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
    },
    course: {
      type: String, // e.g., "MCA"
    },
    semester: {
      type: Number, // e.g., 2
    },
    // Meta data
    lastLogin: {
      type: Date,
      default: Date.now,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    profileUrl: {
      type: String,
    },
    // OTP / Password Reset
    resetPasswordToken: String,
    resetPasswordExpiresAt: Date,
    verificationToken: String,
    verificationTokenExpiresAt: Date,
  },
  { timestamps: true }
);

// Hash password before saving (Cleaner than doing it in the controller)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return; 
  this.password = await bcryptjs.hash(this.password, 10);
});

export const User = mongoose.model("User", userSchema);