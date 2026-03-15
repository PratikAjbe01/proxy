// server/controllers/authController.js
import bcryptjs from "bcryptjs";
import { User } from "../models/User.js";
import { generateTokenAndSetCookie } from "../middleware/genrateToken.js";

export const signup = async (req, res) => {
  const { email, password, name, role, rollNumber, course, semester, classId } =
    req.body;

  try {
    if (!email || !password || !name) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Name, email, and password are required",
        });
    }

    const userAlreadyExists = await User.findOne({ email });
    if (userAlreadyExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    // Password hashing is handled automatically by our Mongoose 'pre-save' hook!
    const user = new User({
      name,
      email,
      password,
      role: role || "student",
      rollNumber,
      course,
      semester,
      classId,
    });

    await user.save();

    const token = generateTokenAndSetCookie(res, user._id);

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: { ...user._doc, password: undefined },
      token,
    });
  } catch (error) {
    console.error("Signup Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error during signup" });
  }
};

export const login = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials!" });
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials!" });
    }

    // Enforce role selection at login (prevents students logging in via the Faculty portal)
    if (role && role !== user.role) {
      return res.status(403).json({
        success: false,
        message: `Account mismatch. You are registered as a ${user.role}.`,
      });
    }

    const token = generateTokenAndSetCookie(res, user._id);

    user.lastLogin = new Date();
    await user.save({ validateModifiedOnly: true });

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: { ...user._doc, password: undefined },
      token,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error during login" });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token");
    res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error during logout" });
  }
};

export const checkAuth = async (req, res) => {
  try {
    // req.user is already populated by the verifyToken middleware
    res.status(200).json({ success: true, user: req.user });
  } catch (error) {
    console.error("CheckAuth Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
