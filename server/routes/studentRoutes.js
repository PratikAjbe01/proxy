import express from "express";
import { markAttendance } from "../controllers/attendanceController.js";
import { verifyToken, restrictTo } from "../middleware/authMiddleware.js";
import { verifyCollegeWiFi } from "../middleware/networkCheck.js";

const router = express.Router();

// The "Gauntlet": Token Auth -> Role Check -> WiFi Check -> Final Logic
router.post("/mark", verifyToken, restrictTo('student'), verifyCollegeWiFi, markAttendance);

export default router;