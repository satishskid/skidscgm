-- Demo Data for Child Growth Monitor Testing
-- Test Manager: Comprehensive Demo Users and Test Data
-- Password for all demo users: 'Demo123!' (bcrypt hash: $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi)

-- Clear existing data (except admin user)
DELETE FROM measurements;
DELETE FROM children;
DELETE FROM program_providers;
DELETE FROM programs;
DELETE FROM users WHERE email != 'admin@cgm.com';

-- Demo Users for Testing
-- 1. SPONSOR Users
INSERT INTO users (email, password, first_name, last_name, role, is_active, created_at, updated_at) VALUES
('sponsor1@unicef.org', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah', 'Johnson', 'SPONSOR', true, NOW(), NOW()),
('sponsor2@worldvision.org', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Michael', 'Chen', 'SPONSOR', true, NOW(), NOW()),
('sponsor3@savechildren.org', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Emma', 'Williams', 'SPONSOR', true, NOW(), NOW());

-- 2. PROVIDER Users
INSERT INTO users (email, password, first_name, last_name, role, is_active, created_at, updated_at) VALUES
('provider1@healthcenter.ke', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dr. James', 'Mwangi', 'PROVIDER', true, NOW(), NOW()),
('provider2@clinic.ug', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dr. Grace', 'Nakamura', 'PROVIDER', true, NOW(), NOW()),
('provider3@hospital.tz', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dr. Peter', 'Msangi', 'PROVIDER', true, NOW(), NOW());

-- 3. CHW Users
INSERT INTO users (email, password, first_name, last_name, role, is_active, created_at, updated_at) VALUES
('chw1@community.ke', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mary', 'Wanjiku', 'CHW', true, NOW(), NOW()),
('chw2@community.ke', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Kiprotich', 'CHW', true, NOW(), NOW()),
('chw3@community.ug', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Agnes', 'Nalubega', 'CHW', true, NOW(), NOW()),
('chw4@community.tz', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Hassan', 'Mwalimu', 'CHW', true, NOW(), NOW()),
('chw5@community.ke', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Faith', 'Achieng', 'CHW', true, NOW(), NOW());

-- Demo Programs (using actual user IDs from database)
INSERT INTO programs (name, description, sponsor_id, start_date, end_date, location, target_age_min, target_age_max, is_active, created_at, updated_at) VALUES
('UNICEF Nutrition Program Kenya', 'Comprehensive nutrition monitoring for children under 5 in rural Kenya', (SELECT id FROM users WHERE email = 'sponsor1@unicef.org'), '2024-01-01', '2024-12-31', 'Nairobi, Kenya', 0, 60, true, NOW(), NOW()),
('World Vision Uganda Initiative', 'Community-based malnutrition prevention program in Uganda', (SELECT id FROM users WHERE email = 'sponsor2@worldvision.org'), '2024-02-01', '2025-01-31', 'Kampala, Uganda', 6, 60, true, NOW(), NOW()),
('Save the Children Tanzania Project', 'Early childhood nutrition intervention in Tanzania', (SELECT id FROM users WHERE email = 'sponsor3@savechildren.org'), '2024-03-01', '2024-11-30', 'Dar es Salaam, Tanzania', 0, 36, true, NOW(), NOW());

-- Program Provider Assignments
INSERT INTO program_providers (program_id, provider_id, assigned_at) VALUES
((SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'provider1@healthcenter.ke'), NOW()),
((SELECT id FROM programs WHERE name = 'World Vision Uganda Initiative'), (SELECT id FROM users WHERE email = 'provider2@clinic.ug'), NOW()),
((SELECT id FROM programs WHERE name = 'Save the Children Tanzania Project'), (SELECT id FROM users WHERE email = 'provider3@hospital.tz'), NOW()),
((SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'provider2@clinic.ug'), NOW());

-- Demo Children
INSERT INTO children (first_name, last_name, date_of_birth, gender, guardian_name, guardian_phone, program_id, chw_id, address, is_active, created_at, updated_at) VALUES
('Amara', 'Wanjiku', '2022-03-15', 'FEMALE', 'Jane Wanjiku', '+254-700-111001', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 'Kibera Village, Nairobi', true, NOW(), NOW()),
('David', 'Kiprotich', '2021-08-22', 'MALE', 'Susan Kiprotich', '+254-700-111002', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 'Mathare Village, Nairobi', true, NOW(), NOW()),
('Grace', 'Nalubega', '2023-01-10', 'FEMALE', 'Mary Nalubega', '+256-700-111003', (SELECT id FROM programs WHERE name = 'World Vision Uganda Initiative'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 'Kampala Slum, Uganda', true, NOW(), NOW()),
('Samuel', 'Mwalimu', '2022-11-05', 'MALE', 'Fatuma Mwalimu', '+255-700-111004', (SELECT id FROM programs WHERE name = 'Save the Children Tanzania Project'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 'Dar es Salaam, Tanzania', true, NOW(), NOW()),
('Mercy', 'Achieng', '2021-12-18', 'FEMALE', 'Rose Achieng', '+254-700-111005', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 'Kisumu Rural, Kenya', true, NOW(), NOW()),
('Peter', 'Mwangi', '2023-06-30', 'MALE', 'Alice Mwangi', '+254-700-111006', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 'Nakuru Town, Kenya', true, NOW(), NOW());

-- Demo Measurements with realistic WHO Z-scores
INSERT INTO measurements (child_id, chw_id, height, weight, muac, photo_url, notes, height_for_age_z, weight_for_age_z, weight_for_height_z, nutritional_status, measured_at, created_at, updated_at) VALUES
-- Amara's measurements (showing improvement over time)
((SELECT id FROM children WHERE first_name = 'Amara' AND last_name = 'Wanjiku'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 75.2, 9.8, 12.5, '/uploads/measurements/amara_001.jpg', 'Child appears alert and active', -2.1, -1.8, -0.5, 'MODERATE_MALNUTRITION', '2024-01-15 10:30:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Amara' AND last_name = 'Wanjiku'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 76.8, 10.5, 13.2, '/uploads/measurements/amara_002.jpg', 'Good progress, eating well', -1.8, -1.2, -0.2, 'NORMAL', '2024-02-15 11:15:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Amara' AND last_name = 'Wanjiku'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 78.1, 11.2, 13.8, '/uploads/measurements/amara_003.jpg', 'Excellent improvement', -1.5, -0.8, 0.1, 'NORMAL', '2024-03-15 09:45:00', NOW(), NOW()),

-- David's measurements (concerning trend)
((SELECT id FROM children WHERE first_name = 'David' AND last_name = 'Kiprotich'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 82.5, 10.2, 11.8, '/uploads/measurements/david_001.jpg', 'Child seems lethargic', -2.8, -2.5, -1.8, 'SEVERE_MALNUTRITION', '2024-01-20 14:20:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'David' AND last_name = 'Kiprotich'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 83.1, 10.1, 11.5, '/uploads/measurements/david_002.jpg', 'Weight loss concerning, referred to clinic', -2.9, -2.8, -2.1, 'SEVERE_MALNUTRITION', '2024-02-20 13:30:00', NOW(), NOW()),

-- Grace's measurements (normal development)
((SELECT id FROM children WHERE first_name = 'Grace' AND last_name = 'Nalubega'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 68.5, 8.9, 13.5, '/uploads/measurements/grace_001.jpg', 'Healthy child, good appetite', -0.5, -0.3, 0.2, 'NORMAL', '2024-02-01 08:30:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Grace' AND last_name = 'Nalubega'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 70.2, 9.4, 14.1, '/uploads/measurements/grace_002.jpg', 'Continued good growth', -0.3, -0.1, 0.3, 'NORMAL', '2024-03-01 10:15:00', NOW(), NOW()),

-- Samuel's measurements (at risk)
((SELECT id FROM children WHERE first_name = 'Samuel' AND last_name = 'Mwalimu'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 71.8, 8.5, 12.2, '/uploads/measurements/samuel_001.jpg', 'Mild malnutrition detected', -1.9, -2.2, -1.5, 'MODERATE_MALNUTRITION', '2024-03-05 11:45:00', NOW(), NOW()),

-- Mercy's measurements (normal range)
((SELECT id FROM children WHERE first_name = 'Mercy' AND last_name = 'Achieng'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 85.2, 12.8, 14.2, '/uploads/measurements/mercy_001.jpg', 'Child healthy and active', 0.2, 0.5, 0.3, 'NORMAL', '2024-01-25 15:20:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Mercy' AND last_name = 'Achieng'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 86.1, 13.2, 14.8, '/uploads/measurements/mercy_002.jpg', 'Continued good growth', 0.3, 0.6, 0.4, 'NORMAL', '2024-02-25 12:10:00', NOW(), NOW()),

-- Peter's measurements (recent enrollment)
((SELECT id FROM children WHERE first_name = 'Peter' AND last_name = 'Mwangi'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 62.5, 7.2, 12.8, '/uploads/measurements/peter_001.jpg', 'New enrollment, baseline measurement', -1.2, -1.0, -0.3, 'NORMAL', '2024-03-10 16:30:00', NOW(), NOW());

-- Test Summary
SELECT 'Demo Data Creation Complete!' as status;
SELECT 'Users Created:' as category, COUNT(*) as count FROM users WHERE email != 'admin@cgm.com';
SELECT 'Programs Created:' as category, COUNT(*) as count FROM programs;
SELECT 'Children Enrolled:' as category, COUNT(*) as count FROM children;
SELECT 'Measurements Recorded:' as category, COUNT(*) as count FROM measurements;

-- Test Login Credentials Summary
SELECT 
    'TEST CREDENTIALS' as info,
    'All demo users password: Demo123!' as password_info;

SELECT 
    role,
    email,
    first_name || ' ' || last_name as full_name
FROM users 
WHERE email != 'admin@cgm.com'
ORDER BY role, email;