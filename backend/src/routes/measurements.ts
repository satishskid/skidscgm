import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest, validatePagination, validateUUID, validateId } from '../middleware/validation';
import { UserRole } from '../types';
import {
  getMeasurements,
  getMeasurementById,
  createMeasurement,
  updateMeasurement,
  deleteMeasurement,
  getMeasurementsByChild
} from '../controllers/measurementController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all measurements
router.get('/',
  validatePagination,
  getMeasurements
);

// Get measurements by child ID
router.get('/child/:childId',
  validateId('childId'),
  validatePagination,
  getMeasurementsByChild
);

// Get measurement by ID
router.get('/:id',
  validateId('id'),
  getMeasurementById
);

// Create measurement (CHW only)
router.post('/', [
  authorize(UserRole.CHW),
  body('childId')
    .isInt({ min: 1 })
    .withMessage('Child ID must be a valid integer'),
  body('height')
    .isFloat({ min: 30, max: 150 })
    .withMessage('Height must be between 30 and 150 cm'),
  body('weight')
    .isFloat({ min: 1, max: 50 })
    .withMessage('Weight must be between 1 and 50 kg'),
  body('muac')
    .optional()
    .isFloat({ min: 5, max: 30 })
    .withMessage('MUAC must be between 5 and 30 cm'),
  body('photoUrl')
    .optional()
    .isURL()
    .withMessage('Photo URL must be a valid URL'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters'),
  validateRequest
], createMeasurement);

// Update measurement (CHW who created it only)
router.put('/:id', [
  validateId('id'),
  body('height')
    .optional()
    .isFloat({ min: 30, max: 150 })
    .withMessage('Height must be between 30 and 150 cm'),
  body('weight')
    .optional()
    .isFloat({ min: 1, max: 50 })
    .withMessage('Weight must be between 1 and 50 kg'),
  body('muac')
    .optional()
    .isFloat({ min: 5, max: 30 })
    .withMessage('MUAC must be between 5 and 30 cm'),
  body('photoUrl')
    .optional()
    .isURL()
    .withMessage('Photo URL must be a valid URL'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters'),
  validateRequest
], updateMeasurement);

// Delete measurement (CHW who created it or Admin only)
router.delete('/:id',
  validateId('id'),
  deleteMeasurement
);

export default router;