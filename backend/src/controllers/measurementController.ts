import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../database/connection';
import { Measurement, UserRole, PaginatedResponse, AuthenticatedRequest, NutritionalStatus } from '../types';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../utils/errors';

// Helper function to calculate Z-scores (simplified - in production use WHO growth standards)
const calculateZScores = (height: number, weight: number, ageInMonths: number, gender: 'MALE' | 'FEMALE') => {
  // This is a simplified calculation - in production, use WHO growth standards tables
  // For now, returning mock values based on basic thresholds
  const heightForAge = (height - (gender === 'MALE' ? 85 : 83)) / 5;
  const weightForAge = (weight - (gender === 'MALE' ? 12 : 11)) / 2;
  const weightForHeight = (weight - (height * 0.15)) / 1.5;
  
  return {
    heightForAge: Math.round(heightForAge * 100) / 100,
    weightForAge: Math.round(weightForAge * 100) / 100,
    weightForHeight: Math.round(weightForHeight * 100) / 100
  };
};

// Helper function to determine nutritional status from Z-scores
const determineNutritionalStatus = (zScores: any): NutritionalStatus => {
  const { heightForAge, weightForAge, weightForHeight } = zScores;
  
  // Severe malnutrition: any Z-score < -3
  if (heightForAge < -3 || weightForAge < -3 || weightForHeight < -3) {
    return NutritionalStatus.SEVERE_MALNUTRITION;
  }
  
  // Moderate malnutrition: any Z-score between -3 and -2
  if (heightForAge < -2 || weightForAge < -2 || weightForHeight < -2) {
    return NutritionalStatus.MODERATE_MALNUTRITION;
  }
  
  // Mild malnutrition: any Z-score between -2 and -1
  if (heightForAge < -1 || weightForAge < -1 || weightForHeight < -1) {
    return NutritionalStatus.MILD_MALNUTRITION;
  }
  
  return NutritionalStatus.NORMAL;
};

// Get all measurements with filtering and pagination
export const getMeasurements = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { page = 1, limit = 10, childId, programId, chwId, startDate, endDate } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const user = req.user!;

  let query = `
    SELECT m.*, c.name as child_name, c.gender as child_gender, c.date_of_birth,
           u.name as chw_name, p.name as program_name
    FROM measurements m
    LEFT JOIN children c ON m.child_id = c.id
    LEFT JOIN users u ON m.chw_id = u.id
    LEFT JOIN programs p ON m.program_id = p.id
    WHERE 1=1
  `;
  const queryParams: any[] = [];
  let paramIndex = 1;

  // Role-based filtering
  if (user.role === UserRole.CHW) {
    query += ` AND m.chw_id = $${paramIndex}`;
    queryParams.push(user.userId);
    paramIndex++;
  } else if (user.role === UserRole.PROVIDER) {
    query += ` AND m.program_id IN (
      SELECT pp.program_id FROM program_providers pp WHERE pp.provider_id = $${paramIndex}
    )`;
    queryParams.push(user.userId);
    paramIndex++;
  }

  // Additional filters
  if (childId) {
    query += ` AND m.child_id = $${paramIndex}`;
    queryParams.push(childId);
    paramIndex++;
  }

  if (programId) {
    query += ` AND m.program_id = $${paramIndex}`;
    queryParams.push(programId);
    paramIndex++;
  }

  if (chwId) {
    query += ` AND m.chw_id = $${paramIndex}`;
    queryParams.push(chwId);
    paramIndex++;
  }

  if (startDate) {
    query += ` AND m.measured_at >= $${paramIndex}`;
    queryParams.push(startDate);
    paramIndex++;
  }

  if (endDate) {
    query += ` AND m.measured_at <= $${paramIndex}`;
    queryParams.push(endDate);
    paramIndex++;
  }

  // Count query for pagination
  const countQuery = query.replace(
    'SELECT m.*, c.name as child_name, c.gender as child_gender, c.date_of_birth,\n           u.name as chw_name, p.name as program_name',
    'SELECT COUNT(*)'
  );
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Add pagination
  query += ` ORDER BY m.measured_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(Number(limit).toString(), offset.toString());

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

  const response: PaginatedResponse<Measurement> = {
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

// Get measurements by child ID
export const getMeasurementsByChild = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { childId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const user = req.user!;

  // Check if user has access to this child
  let accessQuery = `
    SELECT c.* FROM children c
    WHERE c.id = $1
  `;
  const accessParams = [childId];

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

  // Get measurements for this child
  const query = `
    SELECT m.*, CONCAT(u.first_name, ' ', u.last_name) as chw_name, 
           c.program_id, p.name as program_name
    FROM measurements m
    LEFT JOIN users u ON m.chw_id = u.id
    LEFT JOIN children c ON m.child_id = c.id
    LEFT JOIN programs p ON c.program_id = p.id
    WHERE m.child_id = $1
    ORDER BY m.measured_at DESC
    LIMIT $2 OFFSET $3
  `;

  const countQuery = `
    SELECT COUNT(*) FROM measurements WHERE child_id = $1
  `;

  const [result, countResult] = await Promise.all([
    pool.query(query, [childId, Number(limit).toString(), offset.toString()]),
    pool.query(countQuery, [childId])
  ]);

  const total = parseInt(countResult.rows[0].count);
  const measurements = result.rows.map((row: any) => ({
    id: row.id,
    childId: row.child_id,
    chwId: row.chw_id,
    chwName: row.chw_name,
    programId: row.program_id,
    programName: row.program_name,
    height: row.height,
    weight: row.weight,
    muac: row.muac,
    photoUrl: row.photo_url,
    zScores: {
      heightForAge: row.height_for_age_z,
      weightForAge: row.weight_for_age_z,
      weightForHeight: row.weight_for_height_z
    },
    nutritionalStatus: row.nutritional_status,
    notes: row.notes,
    measuredAt: row.measured_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));

  const response: PaginatedResponse<Measurement> = {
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

// Get measurement by ID
export const getMeasurementById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user!;

  let query = `
    SELECT m.*, CONCAT(c.first_name, ' ', c.last_name) as child_name, 
           c.gender as child_gender, c.date_of_birth,
           CONCAT(u.first_name, ' ', u.last_name) as chw_name, 
           c.program_id, p.name as program_name
    FROM measurements m
    LEFT JOIN children c ON m.child_id = c.id
    LEFT JOIN users u ON m.chw_id = u.id
    LEFT JOIN programs p ON c.program_id = p.id
    WHERE m.id = $1
  `;
  const queryParams = [id];

  // Role-based access control
  if (user.role === UserRole.CHW) {
    query += ' AND m.chw_id = $2';
    queryParams.push(user.userId);
  } else if (user.role === UserRole.PROVIDER) {
    query += ` AND c.program_id IN (
      SELECT pp.program_id FROM program_providers pp WHERE pp.provider_id = $2
    )`;
    queryParams.push(user.userId);
  }

  const result = await pool.query(query, queryParams);

  if (result.rows.length === 0) {
    throw createError(404, 'Measurement not found or access denied');
  }

  const row = result.rows[0];
  const measurement: Measurement = {
    id: row.id,
    childId: row.child_id,
    chwId: row.chw_id,
    programId: row.program_id,
    height: row.height,
    weight: row.weight,
    muac: row.muac,
    photoUrl: row.photo_url,
    zScores: {
      heightForAge: row.height_for_age_z,
      weightForAge: row.weight_for_age_z,
      weightForHeight: row.weight_for_height_z
    },
    nutritionalStatus: row.nutritional_status,
    notes: row.notes,
    measuredAt: row.measured_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  res.json({ success: true, data: measurement, timestamp: new Date().toISOString() });
});

// Create new measurement
export const createMeasurement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { childId, height, weight, muac, photoUrl, notes } = req.body;
  const user = req.user!;

  // Verify CHW has access to this child
  const childQuery = `
    SELECT c.*, p.id as program_id FROM children c
    LEFT JOIN programs p ON c.program_id = p.id
    WHERE c.id = $1 AND c.chw_id = $2 AND c.is_active = true
  `;
  const childResult = await pool.query(childQuery, [childId, user.userId]);
  
  if (childResult.rows.length === 0) {
    throw createError(404, 'Child not found or not assigned to you');
  }

  const child = childResult.rows[0];
  
  // Calculate age in months
  const birthDate = new Date(child.date_of_birth);
  const now = new Date();
  const ageInMonths = Math.floor((now.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
  
  // Calculate Z-scores
  const zScores = calculateZScores(height, weight, ageInMonths, child.gender);
  
  // Determine nutritional status
  const nutritionalStatus = determineNutritionalStatus(zScores);

  const query = `
    INSERT INTO measurements (
      child_id, chw_id, height, weight, muac,
      photo_url, height_for_age_z, weight_for_age_z, weight_for_height_z, 
      nutritional_status, notes, measured_at, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW(), NOW())
    RETURNING *
  `;

  const result = await pool.query(query, [
    childId,
    user.userId,
    height,
    weight,
    muac || null,
    photoUrl || null,
    zScores.heightForAge,
    zScores.weightForAge,
    zScores.weightForHeight,
    nutritionalStatus,
    notes || null
  ]);

  const row = result.rows[0];
  const measurement: Measurement = {
    id: row.id,
    childId: row.child_id,
    chwId: row.chw_id,
    programId: child.program_id, // Get from child data
    height: row.height,
    weight: row.weight,
    muac: row.muac,
    photoUrl: row.photo_url,
    zScores: {
      heightForAge: row.height_for_age_z,
      weightForAge: row.weight_for_age_z,
      weightForHeight: row.weight_for_height_z
    },
    nutritionalStatus: row.nutritional_status,
    notes: row.notes,
    measuredAt: row.measured_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  res.status(201).json({ success: true, data: measurement, timestamp: new Date().toISOString() });
});

// Update measurement
export const updateMeasurement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const user = req.user!;

  // Check if measurement exists and user has access (only CHW who created it)
  const accessQuery = `
    SELECT m.*, c.gender, c.date_of_birth FROM measurements m
    LEFT JOIN children c ON m.child_id = c.id
    WHERE m.id = $1 AND m.chw_id = $2
  `;
  const accessResult = await pool.query(accessQuery, [id, user.userId]);
  
  if (accessResult.rows.length === 0) {
    throw createError(404, 'Measurement not found or access denied');
  }

  const existingMeasurement = accessResult.rows[0];

  // Build update query dynamically
  const updateFields = [];
  const updateValues = [];
  let paramIndex = 2;

  const allowedFields = ['height', 'weight', 'muac', 'photoUrl', 'notes'];
  const dbFieldMap: { [key: string]: string } = {
    'photoUrl': 'photo_url'
  };

  let needsZScoreRecalculation = false;

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      const dbField = dbFieldMap[field] || field;
      updateFields.push(`${dbField} = $${paramIndex}`);
      updateValues.push(updates[field]);
      paramIndex++;
      
      if (field === 'height' || field === 'weight') {
        needsZScoreRecalculation = true;
      }
    }
  }

  if (updateFields.length === 0) {
    throw createError(400, 'No valid fields to update');
  }

  // Recalculate Z-scores if height or weight changed
  if (needsZScoreRecalculation) {
    const height = updates.height || existingMeasurement.height;
    const weight = updates.weight || existingMeasurement.weight;
    
    const birthDate = new Date(existingMeasurement.date_of_birth);
    const now = new Date();
    const ageInMonths = Math.floor((now.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    
    const zScores = calculateZScores(height, weight, ageInMonths, existingMeasurement.gender);
    const nutritionalStatus = determineNutritionalStatus(zScores);
    
    updateFields.push(`z_scores = $${paramIndex}`);
    updateValues.push(JSON.stringify(zScores));
    paramIndex++;
    
    updateFields.push(`nutritional_status = $${paramIndex}`);
    updateValues.push(nutritionalStatus);
    paramIndex++;
  }

  updateFields.push(`updated_at = NOW()`);

  const query = `
    UPDATE measurements 
    SET ${updateFields.join(', ')}
    WHERE id = $1
    RETURNING *
  `;

  const result = await pool.query(query, [id, ...updateValues]);
  const row = result.rows[0];
  
  const measurement: Measurement = {
    id: row.id,
    childId: row.child_id,
    chwId: row.chw_id,
    programId: row.program_id,
    height: row.height,
    weight: row.weight,
    muac: row.muac,
    photoUrl: row.photo_url,
    zScores: JSON.parse(row.z_scores),
    nutritionalStatus: row.nutritional_status,
    notes: row.notes,
    measuredAt: row.measured_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  res.json({ success: true, data: measurement, timestamp: new Date().toISOString() });
});

// Delete measurement
export const deleteMeasurement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user!;

  // Check if measurement exists and user has access
  let accessQuery = `
    SELECT m.* FROM measurements m
    WHERE m.id = $1
  `;
  const accessParams = [id];

  // Only CHW who created it or Admin can delete
  if (user.role === UserRole.CHW) {
    accessQuery += ' AND m.chw_id = $2';
    accessParams.push(user.userId);
  } else if (user.role !== UserRole.ADMIN) {
    throw createError(403, 'Access denied');
  }

  const accessResult = await pool.query(accessQuery, accessParams);
  
  if (accessResult.rows.length === 0) {
    throw createError(404, 'Measurement not found or access denied');
  }

  await pool.query('DELETE FROM measurements WHERE id = $1', [id]);
  
  res.json({ success: true, message: 'Measurement deleted successfully', timestamp: new Date().toISOString() });
});