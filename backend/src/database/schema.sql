-- Child Growth Monitor Database Schema
-- PostgreSQL Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('ADMIN', 'SPONSOR', 'PROVIDER', 'CHW');
CREATE TYPE gender_type AS ENUM ('MALE', 'FEMALE');
CREATE TYPE nutritional_status AS ENUM ('NORMAL', 'MODERATE_MALNUTRITION', 'SEVERE_MALNUTRITION');

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role user_role NOT NULL DEFAULT 'CHW',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Programs table
CREATE TABLE programs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sponsor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE,
    location VARCHAR(255),
    target_age_min INTEGER, -- minimum age in months
    target_age_max INTEGER, -- maximum age in months
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Program providers (many-to-many relationship)
CREATE TABLE program_providers (
    id SERIAL PRIMARY KEY,
    program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    provider_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(program_id, provider_id)
);

-- Children table
CREATE TABLE children (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender gender_type NOT NULL,
    program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    guardian_name VARCHAR(255),
    guardian_phone VARCHAR(20),
    guardian_relationship VARCHAR(100),
    address TEXT,
    chw_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Measurements table
CREATE TABLE measurements (
    id SERIAL PRIMARY KEY,
    child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    chw_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    height DECIMAL(5,2) NOT NULL, -- in cm
    weight DECIMAL(5,2) NOT NULL, -- in kg
    muac DECIMAL(4,1), -- Mid-Upper Arm Circumference in cm
    photo_url VARCHAR(500),
    notes TEXT,
    height_for_age_z DECIMAL(4,2), -- Z-score for height-for-age
    weight_for_age_z DECIMAL(4,2), -- Z-score for weight-for-age
    weight_for_height_z DECIMAL(4,2), -- Z-score for weight-for-height
    nutritional_status nutritional_status,
    measured_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

CREATE INDEX idx_programs_sponsor ON programs(sponsor_id);
CREATE INDEX idx_programs_active ON programs(is_active);
CREATE INDEX idx_programs_dates ON programs(start_date, end_date);

CREATE INDEX idx_program_providers_program ON program_providers(program_id);
CREATE INDEX idx_program_providers_provider ON program_providers(provider_id);

CREATE INDEX idx_children_program ON children(program_id);
CREATE INDEX idx_children_chw ON children(chw_id);
CREATE INDEX idx_children_active ON children(is_active);
CREATE INDEX idx_children_dob ON children(date_of_birth);

CREATE INDEX idx_measurements_child ON measurements(child_id);
CREATE INDEX idx_measurements_chw ON measurements(chw_id);
CREATE INDEX idx_measurements_date ON measurements(measured_at);
CREATE INDEX idx_measurements_status ON measurements(nutritional_status);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_programs_updated_at BEFORE UPDATE ON programs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_children_updated_at BEFORE UPDATE ON children
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_measurements_updated_at BEFORE UPDATE ON measurements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin user (password: admin123 - should be changed in production)
INSERT INTO users (email, password, first_name, last_name, role) VALUES 
('admin@cgm.com', '$2b$10$rOvHPxfzO8.Gd8qY9YxJ4.8kQJ5J5J5J5J5J5J5J5J5J5J5J5J5J5O', 'System', 'Administrator', 'ADMIN');

-- Sample data for development (optional)
-- INSERT INTO users (email, password, first_name, last_name, role) VALUES 
-- ('sponsor@example.com', '$2b$10$rOvHPxfzO8.Gd8qY9YxJ4.8kQJ5J5J5J5J5J5J5J5J5J5J5J5J5J5O', 'John', 'Sponsor', 'SPONSOR'),
-- ('provider@example.com', '$2b$10$rOvHPxfzO8.Gd8qY9YxJ4.8kQJ5J5J5J5J5J5J5J5J5J5J5J5J5J5O', 'Jane', 'Provider', 'PROVIDER'),
-- ('chw@example.com', '$2b$10$rOvHPxfzO8.Gd8qY9YxJ4.8kQJ5J5J5J5J5J5J5J5J5J5J5J5J5J5O', 'Mary', 'CHW', 'CHW');