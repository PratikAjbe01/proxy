import express from "express";
import {
  getFacultyClasses,
  getFacultyClassById,
  createFacultyClass,
  updateFacultyClass,
  deleteFacultyClass,
  addStudentToClass,
  removeStudentFromClass,
  getFacultySubjects,
  getAllStudentsForFaculty,
  startSession,
  endSession,
  getFacultySessions,
  getFacultyReports,
} from "../controllers/facultyController.js";
import { verifyToken, restrictTo } from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(verifyToken, restrictTo("faculty"));

// ── Class management ──────────────────────────────────
router.route("/my-classes")
  .get(getFacultyClasses)
  .post(createFacultyClass);

router.route("/my-classes/:id")
  .get(getFacultyClassById)
  .put(updateFacultyClass)
  .delete(deleteFacultyClass);

router.post("/my-classes/:id/students",              addStudentToClass);
router.delete("/my-classes/:id/students/:studentId", removeStudentFromClass);

// ── Reference data (for dropdowns) ───────────────────
router.get("/subjects", getFacultySubjects);
router.get("/students", getAllStudentsForFaculty);

// ── Sessions ──────────────────────────────────────────
router.post("/start-session", startSession);
router.post("/end-session",   endSession);
router.get("/sessions",       getFacultySessions);
router.get("/reports",        getFacultyReports);

export default router;