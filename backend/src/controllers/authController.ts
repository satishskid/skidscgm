import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { User, UserRole, LoginRequest, CreateUserRequest, LoginResponse } from '../types';
import { createError } from '../utils/errors';

const generateToken = (payload: any): string => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET not configured');
  }
  
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  const options: SignOptions = {
    expiresIn: expiresIn as any
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, options);
};

export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email, password }: LoginRequest = req.body;
  
  // Find user by email
  const result = await query(
    'SELECT * FROM users WHERE email = $1 AND is_active = true',
    [email]
  );
  
  if (result.rows.length === 0) {
    throw createError(401, 'Invalid credentials');
  }
  
  const user: User = result.rows[0];
  
  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw createError(401, 'Invalid credentials');
  }
  
  // Update last login
  await query(
    'UPDATE users SET last_login = NOW() WHERE id = $1',
    [user.id]
  );
  
  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });
  
  // Remove password from response
  const { password: _, ...userWithoutPassword } = user;
  
  const response: LoginResponse = {
    user: userWithoutPassword,
    token,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  };
  
  res.status(200).json({
    success: true,
    data: response,
    message: 'Login successful'
  });
});

export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { email, password, first_name, last_name, role }: CreateUserRequest = req.body;
  
  // Check if user already exists
  const existingUser = await query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );
  
  if (existingUser.rows.length > 0) {
    throw createError(409, 'User already exists with this email');
  }
  
  // Hash password
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  
  // Create user
  const result = await query(
    `INSERT INTO users (email, password, first_name, last_name, role, is_active, created_at, updated_at) 
     VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW()) 
     RETURNING id, email, first_name, last_name, role, is_active, created_at, updated_at`,
    [email, hashedPassword, first_name, last_name, role]
  );
  
  const newUser = result.rows[0];
  
  res.status(201).json({
    success: true,
    data: newUser,
    message: 'User created successfully'
  });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { token } = req.body;
  
  if (!token) {
    throw createError(400, 'Refresh token is required');
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    // Verify user still exists and is active
    const result = await query(
      'SELECT id, email, role FROM users WHERE id = $1 AND is_active = true',
      [decoded.userId]
    );
    
    if (result.rows.length === 0) {
      throw createError(401, 'Invalid refresh token');
    }
    
    const user = result.rows[0];
    
    // Generate new token
    const newToken = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });
    
    res.status(200).json({
      success: true,
      data: {
        token: newToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
      },
      message: 'Token refreshed successfully'
    });
  } catch (error) {
    throw createError(401, 'Invalid refresh token');
  }
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // In a more sophisticated implementation, you might want to blacklist the token
  // For now, we'll just return a success response
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

export const getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    throw createError(401, 'User not authenticated');
  }
  
  const result = await query(
    'SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at, last_login FROM users WHERE id = $1',
    [req.user.userId]
  );
  
  if (result.rows.length === 0) {
    throw createError(404, 'User not found');
  }
  
  res.status(200).json({
    success: true,
    data: result.rows[0],
    message: 'Profile retrieved successfully'
  });
});