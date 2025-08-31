import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { createError } from './errorHandler';

export const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.type === 'field' ? (error as any).path : 'unknown',
      message: error.msg,
      value: error.type === 'field' ? (error as any).value : undefined
    }));
    
    const error = createError('Validation failed', 400);
    (error as any).details = errorMessages;
    
    return next(error);
  }
  
  next();
};

export const validatePagination = (req: Request, res: Response, next: NextFunction): void => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const sortBy = req.query.sortBy as string || 'createdAt';
  const sortOrder = (req.query.sortOrder as string)?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  
  // Validate pagination parameters
  if (page < 1) {
    return next(createError('Page must be greater than 0', 400));
  }
  
  if (limit < 1 || limit > 100) {
    return next(createError('Limit must be between 1 and 100', 400));
  }
  
  // Add validated pagination to request
  req.query.page = page.toString();
  req.query.limit = limit.toString();
  req.query.sortBy = sortBy;
  req.query.sortOrder = sortOrder;
  
  next();
};

export const validateUUID = (paramName: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const uuid = req.params[paramName];
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    
    if (!uuid || !uuidRegex.test(uuid)) {
      return next(createError(`Invalid ${paramName} format`, 400));
    }
    
    next();
  };
};

export const validateId = (paramName: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const id = req.params[paramName];
    const idNumber = parseInt(id, 10);
    
    if (!id || isNaN(idNumber) || idNumber <= 0) {
      return next(createError(`Invalid ${paramName} format`, 400));
    }
    
    next();
  };
};