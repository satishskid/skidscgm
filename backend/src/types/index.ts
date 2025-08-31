export interface User {
  id: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
}

import { Request } from 'express';

export enum UserRole {
  ADMIN = 'ADMIN',
  SPONSOR = 'SPONSOR',
  PROVIDER = 'PROVIDER',
  CHW = 'CHW'
}

export interface Program {
  id: string;
  name: string;
  description: string;
  sponsorId: string;
  providerId?: string;
  isActive: boolean;
  startDate: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Child {
  id: string;
  name: string;
  dateOfBirth: Date;
  gender: 'MALE' | 'FEMALE';
  programId: string;
  chwId?: string;
  guardianName?: string;
  guardianPhone?: string;
  address?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Measurement {
  id: string;
  childId: string;
  chwId: string;
  programId: string;
  height: number;
  weight: number;
  muac?: number;
  photoUrl?: string;
  zScores: {
    heightForAge: number;
    weightForAge: number;
    weightForHeight: number;
  };
  nutritionalStatus: NutritionalStatus;
  notes?: string;
  measuredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum NutritionalStatus {
  NORMAL = 'NORMAL',
  MILD_MALNUTRITION = 'MILD_MALNUTRITION',
  MODERATE_MALNUTRITION = 'MODERATE_MALNUTRITION',
  SEVERE_MALNUTRITION = 'SEVERE_MALNUTRITION'
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: Omit<User, 'password'>;
  token: string;
  expiresIn: string;
}

export interface CreateProgramRequest {
  name: string;
  description: string;
  providerId?: string;
  startDate: string;
  endDate?: string;
}

export interface CreateChildRequest {
  name: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE';
  programId: string;
  chwId?: string;
  guardianName?: string;
  guardianPhone?: string;
  address?: string;
}

export interface CreateMeasurementRequest {
  childId: string;
  height: number;
  weight: number;
  muac?: number;
  photoUrl?: string;
  notes?: string;
}