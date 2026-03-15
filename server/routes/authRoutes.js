// server/routes/authRoutes.js
import express from "express";
import {
  signup,
  login,
  logout,
  checkAuth,
} from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

// Protected route to check if user is still logged in on frontend page refresh
router.get("/check", verifyToken, checkAuth);

export default router;
