import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../database/connection';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { User, UserRole, PaginatedResponse } from '../types';

export const getUsers = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const sortBy = req.query.sortBy as string || 'created_at';
  const sortOrder = req.query.sortOrder as string || 'DESC';
  const role = req.query.role as string;
  const search = req.query.search as string;
  
  const offset = (page - 1) * limit;
  
  // Build WHERE clause
  let whereClause = 'WHERE 1=1';
  const queryParams: any[] = [];
  let paramCount = 0;
  
  if (role) {
    paramCount++;
    whereClause += ` AND role = $${paramCount}`;
    queryParams.push(role);
  }
  
  if (search) {
    paramCount++;
    whereClause += ` AND (CONCAT(first_name, ' ', last_name) ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
    queryParams.push(`%${search}%`);
  }
  
  // Get total count
  const countResult = await query(
    `SELECT COUNT(*) as total FROM users ${whereClause}`,
    queryParams
  );
  const total = parseInt(countResult.rows[0].total);
  
  // Get users
  const result = await query(
    `SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at, last_login 
     FROM users ${whereClause} 
     ORDER BY ${sortBy} ${sortOrder} 
     LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
    [...queryParams, limit, offset]
  );
  
  const totalPages = Math.ceil(total / limit);
  
  const response: PaginatedResponse<User> = {
    success: true,
    data: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    },
    timestamp: new Date().toISOString()
  };
  
  res.status(200).json(response);
});

export const getUserById = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  
  // Users can only view their own profile unless they're admin or provider
  const requestedUserId = parseInt(id, 10);
  const currentUserId = req.user?.userId ? parseInt(req.user.userId, 10) : null;
  
  if (currentUserId !== requestedUserId && 
      req.user?.role !== UserRole.ADMIN && 
      req.user?.role !== UserRole.PROVIDER) {
    throw createError('Access denied', 403);
  }
  
  const result = await query(
    'SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at, last_login FROM users WHERE id = $1',
    [id]
  );
  
  if (result.rows.length === 0) {
    throw createError('User not found', 404);
  }
  
  res.status(200).json({
    success: true,
    data: result.rows[0],
    message: 'User retrieved successfully'
  });
});

export const updateUser = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { name, email, role, isActive } = req.body;
  
  // Users can only update their own profile unless they're admin
  if (req.user?.userId !== id && req.user?.role !== UserRole.ADMIN) {
    throw createError('Access denied', 403);
  }
  
  // Only admins can change roles and active status
  if ((role || isActive !== undefined) && req.user?.role !== UserRole.ADMIN) {
    throw createError('Only admins can change role or active status', 403);
  }
  
  // Check if user exists
  const existingUser = await query('SELECT id FROM users WHERE id = $1', [id]);
  if (existingUser.rows.length === 0) {
    throw createError('User not found', 404);
  }
  
  // Check if email is already taken by another user
  if (email) {
    const emailCheck = await query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [email, id]
    );
    if (emailCheck.rows.length > 0) {
      throw createError('Email already in use', 409);
    }
  }
  
  // Build update query
  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 0;
  
  if (name) {
    paramCount++;
    updates.push(`name = $${paramCount}`);
    values.push(name);
  }
  
  if (email) {
    paramCount++;
    updates.push(`email = $${paramCount}`);
    values.push(email);
  }
  
  if (role) {
    paramCount++;
    updates.push(`role = $${paramCount}`);
    values.push(role);
  }
  
  if (isActive !== undefined) {
    paramCount++;
    updates.push(`is_active = $${paramCount}`);
    values.push(isActive);
  }
  
  if (updates.length === 0) {
    throw createError('No valid fields to update', 400);
  }
  
  paramCount++;
  updates.push(`updated_at = NOW()`);
  values.push(id);
  
  const result = await query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} 
     RETURNING id, email, name, role, is_active, created_at, updated_at`,
    values
  );
  
  res.status(200).json({
    success: true,
    data: result.rows[0],
    message: 'User updated successfully'
  });
});

export const deleteUser = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  
  // Prevent self-deletion
  if (req.user?.userId === id) {
    throw createError('Cannot delete your own account', 400);
  }
  
  const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
  
  if (result.rows.length === 0) {
    throw createError('User not found', 404);
  }
  
  res.status(200).json({
    success: true,
    message: 'User deleted successfully'
  });
});

export const changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body;
  
  // Users can only change their own password unless they're admin
  if (req.user?.userId !== id && req.user?.role !== UserRole.ADMIN) {
    throw createError('Access denied', 403);
  }
  
  // Get current user
  const result = await query('SELECT password FROM users WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw createError('User not found', 404);
  }
  
  const user = result.rows[0];
  
  // Verify current password (skip for admin changing other user's password)
  if (req.user?.userId === id) {
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw createError('Current password is incorrect', 400);
    }
  }
  
  // Hash new password
  const saltRounds = 12;
  const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);
  
  // Update password
  await query(
    'UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2',
    [hashedNewPassword, id]
  );
  
  res.status(200).json({
    success: true,
    message: 'Password changed successfully'
  });
});