import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest, validatePagination, validateUUID, validateId } from '../middleware/validation';
import { UserRole } from '../types';
import {
  getPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
  assignProvider
} from '../controllers/programController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all programs
router.get('/',
  validatePagination,
  getPrograms
);

// Get program by ID
router.get('/:id',
  validateId('id'),
  getProgramById
);

// Create program (Sponsor only)
router.post('/', [
  authorize(UserRole.SPONSOR),
  body('name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Program name must be at least 2 characters long'),
  body('description')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters long'),
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
  body('providerId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Provider ID must be a valid integer'),
  validateRequest
], createProgram);

// Update program (Sponsor or assigned Provider)
router.put('/:id', [
  validateId('id'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Program name must be at least 2 characters long'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters long'),
  body('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  validateRequest
], updateProgram);

// Delete program (Sponsor only)
router.delete('/:id',
  authorize(UserRole.SPONSOR),
  validateId('id'),
  deleteProgram
);

// Assign provider to program (Sponsor only)
router.put('/:id/provider', [
  authorize(UserRole.SPONSOR),
  validateId('id'),
  body('providerId')
    .isInt({ min: 1 })
    .withMessage('Provider ID must be a valid integer'),
  validateRequest
], assignProvider);

export default router;