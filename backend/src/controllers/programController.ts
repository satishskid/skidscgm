import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { createError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { Program, UserRole, PaginatedResponse, CreateProgramRequest } from '../types';

export const getPrograms = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const sortBy = req.query.sortBy as string || 'created_at';
  const sortOrder = req.query.sortOrder as string || 'DESC';
  const sponsorId = req.query.sponsorId as string;
  const providerId = req.query.providerId as string;
  const isActive = req.query.isActive as string;
  
  const offset = (page - 1) * limit;
  
  // Build WHERE clause based on user role
  let whereClause = 'WHERE 1=1';
  const queryParams: any[] = [];
  let paramCount = 0;
  
  // Role-based filtering
  if (req.user?.role === UserRole.SPONSOR) {
    paramCount++;
    whereClause += ` AND sponsor_id = $${paramCount}`;
    queryParams.push(req.user.userId);
  } else if (req.user?.role === UserRole.PROVIDER) {
    paramCount++;
    whereClause += ` AND p.id IN (SELECT program_id FROM program_providers WHERE provider_id = $${paramCount})`;
    queryParams.push(req.user.userId);
  } else if (req.user?.role === UserRole.CHW) {
    // CHWs can only see programs they're assigned to through children
    paramCount++;
    whereClause += ` AND id IN (SELECT DISTINCT program_id FROM children WHERE chw_id = $${paramCount})`;
    queryParams.push(req.user.userId);
  }
  
  // Additional filters
  if (sponsorId) {
    paramCount++;
    whereClause += ` AND sponsor_id = $${paramCount}`;
    queryParams.push(sponsorId);
  }
  
  if (providerId) {
    paramCount++;
    whereClause += ` AND p.id IN (SELECT program_id FROM program_providers WHERE provider_id = $${paramCount})`;
    queryParams.push(providerId);
  }
  
  if (isActive !== undefined) {
    paramCount++;
    whereClause += ` AND is_active = $${paramCount}`;
    queryParams.push(isActive === 'true');
  }
  
  // Get total count
  const countResult = await query(
    `SELECT COUNT(*) as total FROM programs p ${whereClause}`,
    queryParams
  );
  const total = parseInt(countResult.rows[0].total);
  
  // Get programs with sponsor and provider info
  const result = await query(
    `SELECT p.*, 
            s.first_name || ' ' || s.last_name as sponsor_name, s.email as sponsor_email,
            pr.first_name || ' ' || pr.last_name as provider_name, pr.email as provider_email
     FROM programs p
     LEFT JOIN users s ON p.sponsor_id = s.id
     LEFT JOIN program_providers pp ON p.id = pp.program_id
     LEFT JOIN users pr ON pp.provider_id = pr.id
     ${whereClause} 
     ORDER BY p.${sortBy} ${sortOrder} 
     LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
    [...queryParams, limit, offset]
  );
  
  const totalPages = Math.ceil(total / limit);
  
  const response: PaginatedResponse<Program> = {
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

export const getProgramById = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  
  const result = await query(
    `SELECT p.*, 
            s.first_name || ' ' || s.last_name as sponsor_name, s.email as sponsor_email,
            pr.first_name || ' ' || pr.last_name as provider_name, pr.email as provider_email
     FROM programs p
     LEFT JOIN users s ON p.sponsor_id = s.id
     LEFT JOIN program_providers pp ON p.id = pp.program_id
     LEFT JOIN users pr ON pp.provider_id = pr.id
     WHERE p.id = $1`,
    [id]
  );
  
  if (result.rows.length === 0) {
    throw createError('Program not found', 404);
  }
  
  const program = result.rows[0];
  
  // Check access permissions
  if (req.user?.role === UserRole.SPONSOR && program.sponsor_id !== req.user.userId) {
    throw createError('Access denied', 403);
  } else if (req.user?.role === UserRole.PROVIDER) {
    // Check if provider is assigned to this program
    const providerAccess = await query(
      'SELECT id FROM program_providers WHERE program_id = $1 AND provider_id = $2 LIMIT 1',
      [id, req.user.userId]
    );
    if (providerAccess.rows.length === 0) {
      throw createError('Access denied', 403);
    }
  } else if (req.user?.role === UserRole.CHW) {
    // Check if CHW has children in this program
    const chwAccess = await query(
      'SELECT id FROM children WHERE program_id = $1 AND chw_id = $2 LIMIT 1',
      [id, req.user.userId]
    );
    if (chwAccess.rows.length === 0) {
      throw createError('Access denied', 403);
    }
  }
  
  res.status(200).json({
    success: true,
    data: program,
    message: 'Program retrieved successfully'
  });
});

export const createProgram = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { name, description, startDate, endDate, providerId }: CreateProgramRequest = req.body;
  
  // Validate provider exists if provided
  if (providerId) {
    const providerCheck = await query(
      'SELECT id FROM users WHERE id = $1 AND role = $2 AND is_active = true',
      [providerId, UserRole.PROVIDER]
    );
    if (providerCheck.rows.length === 0) {
      throw createError('Provider not found or inactive', 404);
    }
  }
  
  // Validate dates
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : null;
  
  if (end && end <= start) {
    throw createError('End date must be after start date', 400);
  }
  
  const result = await query(
    `INSERT INTO programs (name, description, sponsor_id, start_date, end_date, is_active, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())
     RETURNING *`,
    [name, description, req.user!.userId, start, end]
  );
  
  res.status(201).json({
    success: true,
    data: result.rows[0],
    message: 'Program created successfully'
  });
});

export const updateProgram = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { name, description, startDate, endDate, isActive } = req.body;
  
  // Check if program exists and user has permission
  const programCheck = await query('SELECT * FROM programs WHERE id = $1', [id]);
  if (programCheck.rows.length === 0) {
    throw createError('Program not found', 404);
  }
  
  const program = programCheck.rows[0];
  
  // Check permissions
  if (req.user?.role === UserRole.SPONSOR && program.sponsor_id !== req.user.userId) {
    throw createError('Access denied', 403);
  } else if (req.user?.role === UserRole.PROVIDER && program.provider_id !== req.user.userId) {
    throw createError('Access denied', 403);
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
  
  if (description) {
    paramCount++;
    updates.push(`description = $${paramCount}`);
    values.push(description);
  }
  
  if (startDate) {
    paramCount++;
    updates.push(`start_date = $${paramCount}`);
    values.push(new Date(startDate));
  }
  
  if (endDate) {
    paramCount++;
    updates.push(`end_date = $${paramCount}`);
    values.push(new Date(endDate));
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
    `UPDATE programs SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
    values
  );
  
  res.status(200).json({
    success: true,
    data: result.rows[0],
    message: 'Program updated successfully'
  });
});

export const deleteProgram = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  
  // Check if program exists and user owns it
  const programCheck = await query(
    'SELECT id FROM programs WHERE id = $1 AND sponsor_id = $2',
    [id, req.user!.userId]
  );
  
  if (programCheck.rows.length === 0) {
    throw createError('Program not found or access denied', 404);
  }
  
  // Check if program has children
  const childrenCheck = await query(
    'SELECT id FROM children WHERE program_id = $1 LIMIT 1',
    [id]
  );
  
  if (childrenCheck.rows.length > 0) {
    throw createError('Cannot delete program with existing children', 400);
  }
  
  await query('DELETE FROM programs WHERE id = $1', [id]);
  
  res.status(200).json({
    success: true,
    message: 'Program deleted successfully'
  });
});

export const assignProvider = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { providerId } = req.body;
  
  // Check if program exists and user owns it
  const programCheck = await query(
    'SELECT id FROM programs WHERE id = $1 AND sponsor_id = $2',
    [id, req.user!.userId]
  );
  
  if (programCheck.rows.length === 0) {
    throw createError('Program not found or access denied', 404);
  }
  
  // Validate provider
  const providerCheck = await query(
    'SELECT id FROM users WHERE id = $1 AND role = $2 AND is_active = true',
    [providerId, UserRole.PROVIDER]
  );
  
  if (providerCheck.rows.length === 0) {
    throw createError('Provider not found or inactive', 404);
  }
  
  // Check if provider is already assigned to this program
  const existingAssignment = await query(
    'SELECT id FROM program_providers WHERE program_id = $1 AND provider_id = $2',
    [id, providerId]
  );
  
  if (existingAssignment.rows.length > 0) {
    throw createError('Provider is already assigned to this program', 400);
  }
  
  // Insert into program_providers junction table
  const result = await query(
    'INSERT INTO program_providers (program_id, provider_id, assigned_at) VALUES ($1, $2, NOW()) RETURNING *',
    [id, providerId]
  );
  
  // Get the updated program with provider info
  const programResult = await query(
    `SELECT p.*, u.first_name || ' ' || u.last_name as provider_name, u.email as provider_email
     FROM programs p
     LEFT JOIN program_providers pp ON p.id = pp.program_id AND pp.provider_id = $2
     LEFT JOIN users u ON pp.provider_id = u.id
     WHERE p.id = $1`,
    [id, providerId]
  );
  
  res.status(200).json({
    success: true,
    data: {
      assignment: result.rows[0],
      program: programResult.rows[0]
    },
    message: 'Provider assigned successfully'
  });
});