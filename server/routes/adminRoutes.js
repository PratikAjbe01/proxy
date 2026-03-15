import express from "express";
import { createSubject, createClass, getAllStudents } from "../controllers/adminController.js";
import { verifyToken, restrictTo } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only Admins can access these
router.use(verifyToken, restrictTo('admin'));

router.post("/subjects", createSubject);
router.post("/classes", createClass);
router.get("/students", getAllStudents);

export default router;