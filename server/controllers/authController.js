import jwt  from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });


// ──────────────────────────────────────────
// POST /api/auth/register (NEW)
// ──────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password, role, rollNumber, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    // Prevent users from bypassing the setup page to become admins
    if (role === 'admin') {
      return res.status(403).json({ success: false, message: 'Admins cannot be created via standard registration' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already in use' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student', // Default to student
      rollNumber: role === 'student' ? rollNumber : undefined,
      department: role === 'faculty' ? department : undefined,
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNumber: user.rollNumber,
        department: user.department,
      },
    });
  } catch (err) {
    console.error('[register]', err.message);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// ──────────────────────────────────────────
// POST /api/auth/login
// ──────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password are required" });

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: "Invalid email or password" });

    if (!user.isActive)
      return res.status(403).json({ success: false, message: "Account is deactivated. Contact admin." });

    // If the frontend sends a role, validate it matches the account
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This account is registered as ${user.role}, not ${role}. Please select the correct role.`,
      });
    }

    const token = signToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        _id:        user._id,
        name:       user.name,
        email:      user.email,
        role:       user.role,
        rollNumber: user.rollNumber,
        department: user.department,
        phone:      user.phone,
      },
    });
  } catch (err) {
    console.error("[login]", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ──────────────────────────────────────────
// GET /api/auth/me
// ──────────────────────────────────────────
export const getMe = (req, res) => {
  res.json({ success: true, user: req.user });
};

export const checkSetup = async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    res.json({ setupRequired: !adminExists });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const setupAdmin = async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists) {
      return res.status(403).json({
        message: "Setup already completed. An admin account already exists.",
      });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const admin = await User.create({ name, email, password, role: "admin" });

    // FIX: was generateToken() — function is named signToken in this file
    const token = signToken(admin._id);

    res.status(201).json({
      message: "Admin account created successfully",
      token,
      user: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already in use" });
    }
    res.status(500).json({ message: "Server error during setup" });
  }
};