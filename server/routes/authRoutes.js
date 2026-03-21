import express from 'express';
import {
  login,
  getMe,
  checkSetup,
  setupAdmin,
  register // <-- Import the new function
} from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/check-setup', checkSetup);   
router.post('/setup',      setupAdmin);   
router.post('/login',      login);
router.post('/register',   register); // <-- Add this route
router.get('/me',          verifyToken, getMe);

export default router;