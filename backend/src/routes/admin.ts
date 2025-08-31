import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest, validatePagination, validateUUID } from '../middleware/validation';
import { UserRole } from '../types';
import {
  getDashboardStats,
  getAllUsers,
  createUser,
  updateUserRole,
  deactivateUser,
  getAllPrograms,
  getAllChildren,
  getAllMeasurements,
  getSystemHealth
} from '../controllers/adminController';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize(UserRole.ADMIN));

// Dashboard statistics
router.get('/dashboard/stats', getDashboardStats);

// System health check
router.get('/system/health', getSystemHealth);

// User management
router.get('/users',
  validatePagination,
  getAllUsers
);

router.post('/users', [
  body('email')
    .isEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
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
    .withMessage('Role must be one of: ADMIN, SPONSOR, PROVIDER, CHW'),
  validateRequest
], createUser);

router.put('/users/:id/role', [
  validateUUID('id'),
  body('role')
    .isIn(['ADMIN', 'SPONSOR', 'PROVIDER', 'CHW'])
    .withMessage('Role must be one of: ADMIN, SPONSOR, PROVIDER, CHW'),
  validateRequest
], updateUserRole);

router.put('/users/:id/deactivate',
  validateUUID('id'),
  deactivateUser
);

// Program management
router.get('/programs',
  validatePagination,
  getAllPrograms
);

// Children management
router.get('/children',
  validatePagination,
  getAllChildren
);

// Measurements management
router.get('/measurements',
  validatePagination,
  getAllMeasurements
);

export default router;