import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest, validatePagination, validateUUID, validateId } from '../middleware/validation';
import { UserRole } from '../types';
import {
  getChildren,
  getChildById,
  createChild,
  updateChild,
  deleteChild,
  assignCHW
} from '../controllers/childController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all children
router.get('/',
  validatePagination,
  getChildren
);

// Get child by ID
router.get('/:id',
  validateId('id'),
  getChildById
);

// Create child (Provider only)
router.post('/', [
  authorize(UserRole.PROVIDER),
  body('name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Child name must be at least 2 characters long'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Date of birth must be a valid date'),
  body('gender')
    .isIn(['MALE', 'FEMALE'])
    .withMessage('Gender must be MALE or FEMALE'),
  body('programId')
    .isInt({ min: 1 })
    .withMessage('Program ID must be a valid integer'),
  body('chwId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('CHW ID must be a valid integer'),
  body('guardianName')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Guardian name must be at least 2 characters long'),
  body('guardianPhone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Guardian phone must be a valid phone number'),
  body('address')
    .optional()
    .trim()
    .isLength({ min: 5 })
    .withMessage('Address must be at least 5 characters long'),
  validateRequest
], createChild);

// Update child (Provider or assigned CHW)
router.put('/:id', [
  validateId('id'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Child name must be at least 2 characters long'),
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Date of birth must be a valid date'),
  body('gender')
    .optional()
    .isIn(['MALE', 'FEMALE'])
    .withMessage('Gender must be MALE or FEMALE'),
  body('guardianName')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Guardian name must be at least 2 characters long'),
  body('guardianPhone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Guardian phone must be a valid phone number'),
  body('address')
    .optional()
    .trim()
    .isLength({ min: 5 })
    .withMessage('Address must be at least 5 characters long'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  validateRequest
], updateChild);

// Delete child (Provider only)
router.delete('/:id',
  authorize(UserRole.PROVIDER),
  validateId('id'),
  deleteChild
);

// Assign CHW to child (Provider only)
router.put('/:id/chw', [
  authorize(UserRole.PROVIDER),
  validateId('id'),
  body('chwId')
    .isInt({ min: 1 })
    .withMessage('CHW ID must be a valid integer'),
  validateRequest
], assignCHW);

export default router;