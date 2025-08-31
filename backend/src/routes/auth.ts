import { Router } from 'express';
import { body } from 'express-validator';
import { login, register, refreshToken, logout, getProfile } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';

const router = Router();

// Login
router.post('/login', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  validateRequest
], login);

// Register (Admin only in production, open for development)
router.post('/register', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('first_name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters long'),
  body('last_name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters long'),
  body('role')
    .isIn(['ADMIN', 'SPONSOR', 'PROVIDER', 'CHW'])
    .withMessage('Invalid role'),
  validateRequest
], register);

// Refresh token
router.post('/refresh', refreshToken);

// Logout
router.post('/logout', authenticate, logout);

// Get current user profile
router.get('/profile', authenticate, getProfile);

export default router;