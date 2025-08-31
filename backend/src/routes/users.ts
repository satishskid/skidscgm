import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest, validatePagination, validateUUID, validateId } from '../middleware/validation';
import { UserRole } from '../types';
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  changePassword
} from '../controllers/userController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all users (Admin and Provider only)
router.get('/',
  authorize(UserRole.ADMIN, UserRole.PROVIDER),
  validatePagination,
  getUsers
);

// Get user by ID
router.get('/:id',
  validateId('id'),
  getUserById
);

// Update user (Admin only, or user updating themselves)
router.put('/:id', [
  validateId('id'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('role')
    .optional()
    .isIn(['ADMIN', 'SPONSOR', 'PROVIDER', 'CHW'])
    .withMessage('Invalid role'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  validateRequest
], updateUser);

// Delete user (Admin only)
router.delete('/:id',
  authorize(UserRole.ADMIN),
  validateId('id'),
  deleteUser
);

// Change password
router.put('/:id/password', [
  validateId('id'),
  body('currentPassword')
    .isLength({ min: 6 })
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
  validateRequest
], changePassword);

export default router;