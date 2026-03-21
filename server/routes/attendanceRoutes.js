import express from 'express';
import { markAttendance } from '../controllers/attendanceController.js';
import { verifyToken, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/mark', verifyToken, restrictTo('student'), markAttendance);

export default router;