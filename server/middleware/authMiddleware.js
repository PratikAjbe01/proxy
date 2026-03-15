import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export const verifyToken = async (req, res, next) => {
  let token = req.cookies?.token;

  // Fallback to Bearer token if cookies aren't used (e.g., mobile apps)
  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Unauthorized - No token provided" });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user data to request, excluding password
    req.user = await User.findById(decoded.userId).select("-password");

    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    next();
  } catch (error) {
    // Log error for debugging
    console.error("Auth Middleware Error:", error.message);

    // If token is malformed (SyntaxError), tampered (JsonWebTokenError), or expired
    // We catch SyntaxError specifically because of the "Unexpected token" issue in the logs
    if (
      error.name === "JsonWebTokenError" || 
      error.name === "TokenExpiredError" || 
      error instanceof SyntaxError
    ) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Invalid or expired token",
      });
    }

    // Default to 500 for actual server/internal errors
    return res.status(500).json({
      success: false,
      message: "Server error during authentication",
    });
  }
};

// Role-based authorization middleware
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role (${req.user?.role || 'none'}) is not authorized to access this resource.`,
      });
    }
    next();
  };
};