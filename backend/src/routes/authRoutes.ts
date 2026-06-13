import express from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController.ts';
import { protect } from '../middleware/authMiddleware.ts';

const router = express.Router();

// Public auth endpoints
router.post('/register', registerUser);
router.post('/login', loginUser);

// Authenticated session profile endpoint
router.get('/me', protect, getMe);

export default router;
