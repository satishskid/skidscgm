import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../database/connection';
import { Child, UserRole, PaginatedResponse, AuthenticatedRequest } from '../types';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../utils/errors';

// Get all children with filtering and pagination
export const getChildren = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { page = 1, limit = 10, programId, chwId, isActive } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const user = req.user!;

  let query = `
    SELECT c.*, p.name as program_name, CONCAT(u.first_name, ' ', u.last_name) as chw_name
    FROM children c
    LEFT JOIN programs p ON c.program_id = p.id
    LEFT JOIN users u ON c.chw_id = u.id
    WHERE 1=1
  `;
  const queryParams: any[] = [];
  let paramIndex = 1;

  // Role-based filtering
  if (user.role === UserRole.CHW) {
    query += ` AND c.chw_id = $${paramIndex}`;
    queryParams.push(user.userId);
    paramIndex++;
  } else if (user.role === UserRole.PROVIDER) {
    query += ` AND c.program_id IN (
      SELECT pp.program_id FROM program_providers pp WHERE pp.provider_id = $${paramIndex}
    )`;
    queryParams.push(user.userId);
    paramIndex++;
  }

  // Additional filters
  if (programId) {
    query += ` AND c.program_id = $${paramIndex}`;
    queryParams.push(programId);
    paramIndex++;
  }

  if (chwId) {
    query += ` AND c.chw_id = $${paramIndex}`;
    queryParams.push(chwId);
    paramIndex++;
  }

  if (isActive !== undefined) {
    query += ` AND c.is_active = $${paramIndex}`;
    queryParams.push(isActive === 'true');
    paramIndex++;
  }

  // Count query for pagination
  const countQuery = query.replace(
    'SELECT c.*, p.name as program_name, u.name as chw_name',
    'SELECT COUNT(*)'
  );
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Add pagination
  query += ` ORDER BY c.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(Number(limit), offset);

  const result = await pool.query(query, queryParams);
  const children = result.rows.map(row => ({
    id: row.id,
    name: row.name,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    programId: row.program_id,
    programName: row.program_name,
    chwId: row.chw_id,
    chwName: row.chw_name,
    guardianName: row.guardian_name,
    guardianPhone: row.guardian_phone,
    address: row.address,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));

  const response: PaginatedResponse<Child> = {
    success: true,
    data: children,
    timestamp: new Date().toISOString(),
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
      hasNext: Number(page) < Math.ceil(total / Number(limit)),
      hasPrev: Number(page) > 1
    }
  };

  res.json(response);
});

// Get child by ID
export const getChildById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user!;

  let query = `
    SELECT c.*, p.name as program_name, CONCAT(u.first_name, ' ', u.last_name) as chw_name
    FROM children c
    LEFT JOIN programs p ON c.program_id = p.id
    LEFT JOIN users u ON c.chw_id = u.id
    WHERE c.id = $1
  `;
  const queryParams = [id];

  // Role-based access control
  if (user.role === UserRole.CHW) {
    query += ' AND c.chw_id = $2';
    queryParams.push(user.userId);
  } else if (user.role === UserRole.PROVIDER) {
    query += ` AND c.program_id IN (
      SELECT pp.program_id FROM program_providers pp WHERE pp.provider_id = $2
    )`;
    queryParams.push(user.userId);
  }

  const result = await pool.query(query, queryParams);

  if (result.rows.length === 0) {
    throw createError(404, 'Child not found or access denied');
  }

  const row = result.rows[0];
  const child: Child = {
    id: row.id,
    name: `${row.first_name} ${row.last_name}`.trim(),
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    programId: row.program_id,
    chwId: row.chw_id,
    guardianName: row.guardian_name,
    guardianPhone: row.guardian_phone,
    address: `${row.county || ''} ${row.sub_county || ''} ${row.ward || ''} ${row.village || ''}`.trim(),
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  res.json({ data: child });
});

// Create new child
export const createChild = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    name,
    dateOfBirth,
    gender,
    programId,
    chwId,
    guardianName,
    guardianPhone,
    address
  } = req.body;
  const user = req.user!;

  // Verify provider has access to the program
  if (user.role === UserRole.PROVIDER) {
    const programAccess = await pool.query(
      'SELECT 1 FROM program_providers WHERE program_id = $1 AND provider_id = $2',
      [programId, user.userId]
    );
    if (programAccess.rows.length === 0) {
      throw createError(403, 'Access denied to this program');
    }
  }

  // Verify CHW exists and belongs to the program (if provided)
  if (chwId) {
    const chwCheck = await pool.query(
      `SELECT 1 FROM users u 
       JOIN program_providers pp ON u.id = pp.provider_id 
       WHERE u.id = $1 AND u.role = 'CHW' AND pp.program_id = $2`,
      [chwId, programId]
    );
    if (chwCheck.rows.length === 0) {
      throw createError(400, 'Invalid CHW or CHW not assigned to this program');
    }
  }

  // Validate date of birth (not in future, reasonable age range)
  const birthDate = new Date(dateOfBirth);
  const now = new Date();
  const fiveYearsAgo = new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());
  
  if (birthDate > now) {
    throw createError(400, 'Date of birth cannot be in the future');
  }
  if (birthDate < fiveYearsAgo) {
    throw createError(400, 'Child must be under 5 years old');
  }

  const query = `
    INSERT INTO children (
      first_name, last_name, date_of_birth, gender, program_id, chw_id,
      guardian_name, guardian_phone, guardian_relationship, address, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
    RETURNING *
  `;

  const result = await pool.query(query, [
    req.body.firstName || req.body.name?.split(' ')[0] || name,
    req.body.lastName || req.body.name?.split(' ').slice(1).join(' ') || '',
    dateOfBirth,
    gender,
    programId,
    chwId || null,
    guardianName || null,
    guardianPhone || null,
    req.body.guardianRelationship || null,
    address || null
  ]);

  const row = result.rows[0];
  const child: Child = {
    id: row.id,
    name: row.name,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    programId: row.program_id,
    chwId: row.chw_id,
    guardianName: row.guardian_name,
    guardianPhone: row.guardian_phone,
    address: row.address,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  res.status(201).json({ data: child });
});

// Update child
export const updateChild = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const user = req.user!;

  // Check if child exists and user has access
  let accessQuery = `
    SELECT c.*, p.name as program_name
    FROM children c
    LEFT JOIN programs p ON c.program_id = p.id
    WHERE c.id = $1
  `;
  const accessParams = [id];

  if (user.role === UserRole.CHW) {
    accessQuery += ' AND c.chw_id = $2';
    accessParams.push(user.userId);
  } else if (user.role === UserRole.PROVIDER) {
    accessQuery += ` AND c.program_id IN (
      SELECT pp.program_id FROM program_providers pp WHERE pp.provider_id = $2
    )`;
    accessParams.push(user.userId);
  }

  const accessResult = await pool.query(accessQuery, accessParams);
  if (accessResult.rows.length === 0) {
    throw createError(404, 'Child not found or access denied');
  }

  // Validate date of birth if being updated
  if (updates.dateOfBirth) {
    const birthDate = new Date(updates.dateOfBirth);
    const now = new Date();
    const fiveYearsAgo = new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());
    
    if (birthDate > now) {
      throw createError(400, 'Date of birth cannot be in the future');
    }
    if (birthDate < fiveYearsAgo) {
      throw createError(400, 'Child must be under 5 years old');
    }
  }

  // Build update query dynamically
  const updateFields = [];
  const updateValues = [];
  let paramIndex = 2;

  const allowedFields = [
    'dateOfBirth', 'gender', 'guardianName', 
    'guardianPhone', 'address', 'isActive'
  ];
  const dbFieldMap: { [key: string]: string } = {
    'dateOfBirth': 'date_of_birth',
    'guardianName': 'guardian_name',
    'guardianPhone': 'guardian_phone',
    'isActive': 'is_active'
  };

  // Handle name field separately by splitting into first_name and last_name
  if (updates.name !== undefined) {
    const nameParts = updates.name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    updateFields.push(`first_name = $${paramIndex}`);
    updateValues.push(firstName);
    paramIndex++;
    
    updateFields.push(`last_name = $${paramIndex}`);
    updateValues.push(lastName);
    paramIndex++;
  }

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      const dbField = dbFieldMap[field] || field;
      updateFields.push(`${dbField} = $${paramIndex}`);
      updateValues.push(updates[field]);
      paramIndex++;
    }
  }

  if (updateFields.length === 0) {
    throw createError(400, 'No valid fields to update');
  }

  updateFields.push(`updated_at = NOW()`);

  const query = `
    UPDATE children 
    SET ${updateFields.join(', ')}
    WHERE id = $1
    RETURNING *
  `;

  const result = await pool.query(query, [id, ...updateValues]);
  const row = result.rows[0];
  
  const child: Child = {
    id: row.id,
    name: row.name,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    programId: row.program_id,
    chwId: row.chw_id,
    guardianName: row.guardian_name,
    guardianPhone: row.guardian_phone,
    address: row.address,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  res.json({ data: child });
});

// Delete child
export const deleteChild = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user!;

  // Check if child exists and user has access
  const accessQuery = `
    SELECT c.* FROM children c
    WHERE c.id = $1 AND c.program_id IN (
      SELECT pp.program_id FROM program_providers pp WHERE pp.provider_id = $2
    )
  `;
  const accessResult = await pool.query(accessQuery, [id, user.userId]);
  
  if (accessResult.rows.length === 0) {
    throw createError(404, 'Child not found or access denied');
  }

  // Check if child has measurements
  const measurementCheck = await pool.query(
    'SELECT COUNT(*) FROM measurements WHERE child_id = $1',
    [id]
  );
  
  const measurementCount = parseInt(measurementCheck.rows[0].count);
  if (measurementCount > 0) {
    throw createError(400, `Cannot delete child with ${measurementCount} existing measurements`);
  }

  await pool.query('DELETE FROM children WHERE id = $1', [id]);
  
  res.json({ message: 'Child deleted successfully' });
});

// Assign CHW to child
export const assignCHW = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { chwId } = req.body;
  const user = req.user!;

  // Check if child exists and user has access
  const childQuery = `
    SELECT c.*, p.id as program_id FROM children c
    LEFT JOIN programs p ON c.program_id = p.id
    WHERE c.id = $1 AND c.program_id IN (
      SELECT pp.program_id FROM program_providers pp WHERE pp.provider_id = $2
    )
  `;
  const childResult = await pool.query(childQuery, [id, user.userId]);
  
  if (childResult.rows.length === 0) {
    throw createError(404, 'Child not found or access denied');
  }

  const child = childResult.rows[0];

  // Verify CHW exists and has access to the program
  const chwQuery = `
    SELECT u.* FROM users u
    JOIN program_providers pp ON u.id = pp.provider_id
    WHERE u.id = $1 AND u.role = 'CHW' AND pp.program_id = $2
  `;
  const chwResult = await pool.query(chwQuery, [chwId, child.program_id]);
  
  if (chwResult.rows.length === 0) {
    throw createError(400, 'CHW not found or not assigned to this program');
  }

  // Update child's CHW assignment
  const updateResult = await pool.query(
    'UPDATE children SET chw_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [chwId, id]
  );

  const row = updateResult.rows[0];
  const updatedChild: Child = {
    id: row.id,
    name: row.name,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    programId: row.program_id,
    chwId: row.chw_id,
    guardianName: row.guardian_name,
    guardianPhone: row.guardian_phone,
    address: row.address,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  res.json({ data: updatedChild });
});