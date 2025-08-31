import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { pool } from '../database/connection';
import { createError } from '../utils/errors';
import { User, UserRole, PaginatedResponse, AuthenticatedRequest } from '../types';
import { asyncHandler } from '../middleware/errorHandler';

// Get dashboard statistics
export const getDashboardStats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const queries = [
    'SELECT COUNT(*) as total_users FROM users WHERE is_active = true',
    'SELECT COUNT(*) as total_programs FROM programs WHERE is_active = true',
    'SELECT COUNT(*) as total_children FROM children WHERE is_active = true',
    'SELECT COUNT(*) as total_measurements FROM measurements',
    `SELECT 
       COUNT(CASE WHEN role = 'SPONSOR' THEN 1 END) as sponsors,
       COUNT(CASE WHEN role = 'PROVIDER' THEN 1 END) as providers,
       COUNT(CASE WHEN role = 'CHW' THEN 1 END) as chws
     FROM users WHERE is_active = true`,
    `SELECT 
       COUNT(CASE WHEN nutritional_status = 'NORMAL' THEN 1 END) as normal,
       COUNT(CASE WHEN nutritional_status = 'MODERATE_MALNUTRITION' THEN 1 END) as moderate,
       COUNT(CASE WHEN nutritional_status = 'SEVERE_MALNUTRITION' THEN 1 END) as severe
     FROM measurements WHERE measured_at >= NOW() - INTERVAL '30 days'`,
    `SELECT DATE(measured_at) as date, COUNT(*) as count
     FROM measurements 
     WHERE measured_at >= NOW() - INTERVAL '7 days'
     GROUP BY DATE(measured_at)
     ORDER BY date`
  ];

  const results = await Promise.all(queries.map(query => pool.query(query)));

  const stats = {
    totals: {
      users: parseInt(results[0].rows[0].total_users),
      programs: parseInt(results[1].rows[0].total_programs),
      children: parseInt(results[2].rows[0].total_children),
      measurements: parseInt(results[3].rows[0].total_measurements)
    },
    usersByRole: {
      sponsors: parseInt(results[4].rows[0].sponsors),
      providers: parseInt(results[4].rows[0].providers),
      chws: parseInt(results[4].rows[0].chws)
    },
    nutritionalStatus: {
      normal: parseInt(results[5].rows[0].normal),
      moderate: parseInt(results[5].rows[0].moderate),
      severe: parseInt(results[5].rows[0].severe)
    },
    measurementsTrend: results[6].rows.map(row => ({
      date: row.date,
      count: parseInt(row.count)
    }))
  };

  res.json({
    success: true,
    data: stats,
    timestamp: new Date().toISOString()
  });
});

// Get system health information
export const getSystemHealth = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const healthChecks = {
    database: false,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.version
  };

  try {
    await pool.query('SELECT 1');
    healthChecks.database = true;
  } catch (error) {
    healthChecks.database = false;
  }

  const status = healthChecks.database ? 200 : 503;
  
  res.status(status).json({
    success: healthChecks.database,
    data: healthChecks,
    timestamp: new Date().toISOString()
  });
});

// Get all users with pagination and filtering
export const getAllUsers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { page = 1, limit = 10, role, isActive, search } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  let query = `
    SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at, last_login
    FROM users
    WHERE 1=1
  `;
  const queryParams: any[] = [];
  let paramIndex = 1;

  if (role) {
    query += ` AND role = $${paramIndex}`;
    queryParams.push(role);
    paramIndex++;
  }

  if (isActive !== undefined) {
    query += ` AND is_active = $${paramIndex}`;
    queryParams.push(isActive === 'true');
    paramIndex++;
  }

  if (search) {
    query += ` AND (first_name ILIKE $${paramIndex} OR last_name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
    queryParams.push(`%${search}%`);
    paramIndex++;
  }

  // Count query for pagination
  const countQuery = query.replace(
    'SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at, last_login',
    'SELECT COUNT(*)'
  );
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Add pagination
  query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(Number(limit), offset);

  const result = await pool.query(query, queryParams);
  const users = result.rows.map((row: any) => ({
    id: row.id,
    email: row.email,
    first_name: row.first_name,
    last_name: row.last_name,
    role: row.role,
    is_active: row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
    last_login: row.last_login
  }));

  const response: PaginatedResponse<Omit<User, 'password'>> = {
    success: true,
    data: users,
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

// Create new user
export const createUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { email, password, first_name, last_name, role } = req.body;

  // Check if user already exists
  const existingUser = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw createError(409, 'User with this email already exists');
  }

  // Hash password
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const query = `
    INSERT INTO users (email, password, first_name, last_name, role, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
    RETURNING id, email, first_name, last_name, role, is_active, created_at, updated_at
  `;

  const result = await pool.query(query, [
    email,
    hashedPassword,
    first_name,
    last_name,
    role
  ]);

  const row = result.rows[0];
  const user: Omit<User, 'password'> = {
    id: row.id,
    email: row.email,
    first_name: row.first_name,
    last_name: row.last_name,
    role: row.role,
    is_active: row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
    last_login: row.last_login
  };

  res.status(201).json({
    success: true,
    data: user,
    timestamp: new Date().toISOString()
  });
});

// Update user role
export const updateUserRole = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  const currentUser = req.user!;

  // Prevent admin from changing their own role
  if (id === currentUser.userId) {
    throw createError(400, 'Cannot change your own role');
  }

  // Check if user exists
  const userCheck = await pool.query(
    'SELECT id, role FROM users WHERE id = $1',
    [id]
  );

  if (userCheck.rows.length === 0) {
    throw createError(404, 'User not found');
  }

  // Update user role
  const result = await pool.query(
    `UPDATE users 
     SET role = $1, updated_at = NOW() 
     WHERE id = $2 
     RETURNING id, email, first_name, last_name, role, is_active, created_at, updated_at`,
    [role, id.toString()]
  );

  const row = result.rows[0];
  const user: Omit<User, 'password'> = {
    id: row.id,
    email: row.email,
    first_name: row.first_name,
    last_name: row.last_name,
    role: row.role,
    is_active: row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
    last_login: row.last_login
  };

  res.json({
    success: true,
    data: user,
    timestamp: new Date().toISOString()
  });
});

// Deactivate user
export const deactivateUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const currentUser = req.user!;

  // Prevent admin from deactivating themselves
  if (id === currentUser.userId) {
    throw createError(400, 'Cannot deactivate your own account');
  }

  // Check if user exists
  const userCheck = await pool.query(
    'SELECT id FROM users WHERE id = $1',
    [id]
  );

  if (userCheck.rows.length === 0) {
    throw createError(404, 'User not found');
  }

  // Deactivate user
  await pool.query(
    'UPDATE users SET is_active = false, updated_at = NOW() WHERE id = $1',
    [id.toString()]
  );

  res.json({
    success: true,
    message: 'User deactivated successfully',
    timestamp: new Date().toISOString()
  });
});

// Get all programs
export const getAllPrograms = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { page = 1, limit = 10, isActive, sponsorId } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  let query = `
    SELECT p.*, CONCAT(u.first_name, ' ', u.last_name) as sponsor_name
    FROM programs p
    LEFT JOIN users u ON p.sponsor_id = u.id
    WHERE 1=1
  `;
  const queryParams: any[] = [];
  let paramIndex = 1;

  if (isActive !== undefined) {
    query += ` AND p.is_active = $${paramIndex}`;
    queryParams.push(isActive === 'true');
    paramIndex++;
  }

  if (sponsorId) {
    query += ` AND p.sponsor_id = $${paramIndex}`;
    queryParams.push(sponsorId);
    paramIndex++;
  }

  // Count query for pagination
  const countQuery = query.replace(
    'SELECT p.*, CONCAT(u.first_name, \' \', u.last_name) as sponsor_name',
    'SELECT COUNT(*)'
  );
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Add pagination
  query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(Number(limit), offset);

  const result = await pool.query(query, queryParams);
  const programs = result.rows.map((row: any) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    sponsorId: row.sponsor_id,
    sponsorName: row.sponsor_name,
    providerId: row.provider_id,
    isActive: row.is_active,
    startDate: row.start_date,
    endDate: row.end_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));

  const response: PaginatedResponse<any> = {
    success: true,
    data: programs,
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

// Get all children
export const getAllChildren = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { page = 1, limit = 10, programId, chwId, isActive } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  let query = `
    SELECT c.*, p.name as program_name, CONCAT(u.first_name, ' ', u.last_name) as chw_name
    FROM children c
    LEFT JOIN programs p ON c.program_id = p.id
    LEFT JOIN users u ON c.chw_id = u.id
    WHERE 1=1
  `;
  const queryParams: any[] = [];
  let paramIndex = 1;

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
    'SELECT c.*, p.name as program_name, CONCAT(u.first_name, \' \', u.last_name) as chw_name',
    'SELECT COUNT(*)'
  );
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Add pagination
  query += ` ORDER BY c.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(Number(limit), offset);

  const result = await pool.query(query, queryParams);
  const children = result.rows.map((row: any) => ({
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

  const response: PaginatedResponse<any> = {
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

// Get all measurements
export const getAllMeasurements = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { page = 1, limit = 10, childId, programId, chwId, nutritionalStatus } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  let query = `
    SELECT m.*, 
           CONCAT(c.first_name, ' ', c.last_name) as child_name, 
           CONCAT(u.first_name, ' ', u.last_name) as chw_name, 
           p.name as program_name,
           c.program_id
    FROM measurements m
    LEFT JOIN children c ON m.child_id = c.id
    LEFT JOIN users u ON m.chw_id = u.id
    LEFT JOIN programs p ON c.program_id = p.id
    WHERE 1=1
  `;
  const queryParams: any[] = [];
  let paramIndex = 1;

  if (childId) {
    query += ` AND m.child_id = $${paramIndex}`;
    queryParams.push(childId);
    paramIndex++;
  }

  if (programId) {
    query += ` AND c.program_id = $${paramIndex}`;
    queryParams.push(programId);
    paramIndex++;
  }

  if (chwId) {
    query += ` AND m.chw_id = $${paramIndex}`;
    queryParams.push(chwId);
    paramIndex++;
  }

  if (nutritionalStatus) {
    query += ` AND m.nutritional_status = $${paramIndex}`;
    queryParams.push(nutritionalStatus);
    paramIndex++;
  }

  // Count query for pagination
  const countQuery = query.replace(
    'SELECT m.*, \n           CONCAT(c.first_name, \' \', c.last_name) as child_name, \n           CONCAT(u.first_name, \' \', u.last_name) as chw_name, \n           p.name as program_name,\n           c.program_id',
    'SELECT COUNT(*)'
  );
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Add pagination
  query += ` ORDER BY m.measured_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(Number(limit), offset);

  const result = await pool.query(query, queryParams);
  const measurements = result.rows.map((row: any) => ({
    id: row.id,
    childId: row.child_id,
    childName: row.child_name,
    chwId: row.chw_id,
    chwName: row.chw_name,
    programId: row.program_id,
    programName: row.program_name,
    height: row.height,
    weight: row.weight,
    muac: row.muac,
    photoUrl: row.photo_url,
    zScores: row.z_scores,
    nutritionalStatus: row.nutritional_status,
    notes: row.notes,
    measuredAt: row.measured_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));

  const response: PaginatedResponse<any> = {
    success: true,
    data: measurements,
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