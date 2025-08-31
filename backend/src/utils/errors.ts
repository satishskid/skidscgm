export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const createError = (statusCode: number, message: string, code?: string): AppError => {
  return new AppError(message, statusCode, code);
};

// Common error creators
export const createValidationError = (message: string): AppError => {
  return new AppError(message, 400, 'VALIDATION_ERROR');
};

export const createAuthenticationError = (message: string = 'Authentication required'): AppError => {
  return new AppError(message, 401, 'AUTHENTICATION_ERROR');
};

export const createAuthorizationError = (message: string = 'Access denied'): AppError => {
  return new AppError(message, 403, 'AUTHORIZATION_ERROR');
};

export const createNotFoundError = (message: string = 'Resource not found'): AppError => {
  return new AppError(message, 404, 'NOT_FOUND_ERROR');
};

export const createConflictError = (message: string): AppError => {
  return new AppError(message, 409, 'CONFLICT_ERROR');
};

export const createInternalError = (message: string = 'Internal server error'): AppError => {
  return new AppError(message, 500, 'INTERNAL_ERROR');
};