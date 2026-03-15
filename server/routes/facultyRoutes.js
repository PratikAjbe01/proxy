import express from "express";
import { getFacultyClasses ,startAttendanceSession} from "../controllers/facultyController.js";
import { verifyToken, restrictTo } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my-classes", verifyToken, restrictTo('faculty'), getFacultyClasses);
router.post("/start-session", verifyToken, restrictTo('faculty'), startAttendanceSession);
export default router;