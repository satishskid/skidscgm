-- Additional Demo Children Data (10-20 students)
-- This script adds more children to test all features of the Child Growth Monitor system

-- Additional Children for UNICEF Kenya Program
INSERT INTO children (first_name, last_name, date_of_birth, gender, guardian_name, guardian_phone, program_id, chw_id, address, is_active, created_at, updated_at) VALUES
-- Age group: 6-12 months
('Aisha', 'Kamau', '2023-06-15', 'FEMALE', 'Fatuma Kamau', '+254-700-222001', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 'Eastleigh, Nairobi', true, NOW(), NOW()),
('Brian', 'Otieno', '2023-07-20', 'MALE', 'Grace Otieno', '+254-700-222002', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 'Kawangware, Nairobi', true, NOW(), NOW()),
('Cynthia', 'Muthoni', '2023-08-10', 'FEMALE', 'Mary Muthoni', '+254-700-222003', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 'Huruma, Nairobi', true, NOW(), NOW()),

-- Age group: 12-24 months
('Daniel', 'Kipchoge', '2022-09-05', 'MALE', 'Ruth Kipchoge', '+254-700-222004', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 'Eldoret, Kenya', true, NOW(), NOW()),
('Esther', 'Wangari', '2022-10-12', 'FEMALE', 'Jane Wangari', '+254-700-222005', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 'Thika, Kenya', true, NOW(), NOW()),
('Felix', 'Mutua', '2022-11-25', 'MALE', 'Agnes Mutua', '+254-700-222006', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 'Machakos, Kenya', true, NOW(), NOW()),

-- Age group: 24-36 months
('Gloria', 'Chebet', '2021-12-03', 'FEMALE', 'Sarah Chebet', '+254-700-222007', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 'Kericho, Kenya', true, NOW(), NOW()),
('Henry', 'Ochieng', '2021-11-18', 'MALE', 'Mercy Ochieng', '+254-700-222008', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 'Kisumu, Kenya', true, NOW(), NOW()),
('Irene', 'Njeri', '2021-10-30', 'FEMALE', 'Lucy Njeri', '+254-700-222009', (SELECT id FROM programs WHERE name = 'UNICEF Nutrition Program Kenya'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 'Nyeri, Kenya', true, NOW(), NOW()),

-- Additional children for Uganda Program
('Joseph', 'Mukasa', '2022-05-14', 'MALE', 'Christine Mukasa', '+256-700-333001', (SELECT id FROM programs WHERE name = 'World Vision Uganda Initiative'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 'Entebbe, Uganda', true, NOW(), NOW()),
('Kimberly', 'Namatovu', '2023-02-28', 'FEMALE', 'Rose Namatovu', '+256-700-333002', (SELECT id FROM programs WHERE name = 'World Vision Uganda Initiative'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 'Jinja, Uganda', true, NOW(), NOW()),
('Lawrence', 'Ssemakula', '2022-01-15', 'MALE', 'Betty Ssemakula', '+256-700-333003', (SELECT id FROM programs WHERE name = 'World Vision Uganda Initiative'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 'Masaka, Uganda', true, NOW(), NOW()),

-- Additional children for Tanzania Program
('Maria', 'Mwamba', '2023-04-08', 'FEMALE', 'Amina Mwamba', '+255-700-444001', (SELECT id FROM programs WHERE name = 'Save the Children Tanzania Project'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 'Arusha, Tanzania', true, NOW(), NOW()),
('Nathan', 'Kimaro', '2022-07-22', 'MALE', 'Neema Kimaro', '+255-700-444002', (SELECT id FROM programs WHERE name = 'Save the Children Tanzania Project'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 'Moshi, Tanzania', true, NOW(), NOW()),
('Olivia', 'Massawe', '2021-09-16', 'FEMALE', 'Halima Massawe', '+255-700-444003', (SELECT id FROM programs WHERE name = 'Save the Children Tanzania Project'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 'Dodoma, Tanzania', true, NOW(), NOW());

-- Comprehensive Measurements for New Children
-- Aisha's measurements (normal development)
INSERT INTO measurements (child_id, chw_id, height, weight, muac, photo_url, notes, height_for_age_z, weight_for_age_z, weight_for_height_z, nutritional_status, measured_at, created_at, updated_at) VALUES
((SELECT id FROM children WHERE first_name = 'Aisha' AND last_name = 'Kamau'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 65.2, 7.8, 13.2, '/uploads/measurements/aisha_001.jpg', 'Healthy 6-month-old, good appetite', -0.2, 0.1, 0.3, 'NORMAL', '2024-01-10 09:30:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Aisha' AND last_name = 'Kamau'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 67.1, 8.2, 13.8, '/uploads/measurements/aisha_002.jpg', 'Continued good growth', 0.0, 0.2, 0.4, 'NORMAL', '2024-02-10 10:15:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Aisha' AND last_name = 'Kamau'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 68.8, 8.6, 14.1, '/uploads/measurements/aisha_003.jpg', 'Excellent progress', 0.1, 0.3, 0.5, 'NORMAL', '2024-03-10 11:00:00', NOW(), NOW()),

-- Brian's measurements (at risk)
((SELECT id FROM children WHERE first_name = 'Brian' AND last_name = 'Otieno'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 64.5, 6.8, 12.1, '/uploads/measurements/brian_001.jpg', 'Below average weight, monitoring needed', -1.8, -2.1, -1.2, 'MODERATE_MALNUTRITION', '2024-01-15 14:20:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Brian' AND last_name = 'Otieno'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 65.8, 7.1, 12.5, '/uploads/measurements/brian_002.jpg', 'Slight improvement with feeding program', -1.5, -1.8, -1.0, 'MODERATE_MALNUTRITION', '2024-02-15 13:45:00', NOW(), NOW()),

-- Cynthia's measurements (severe case)
((SELECT id FROM children WHERE first_name = 'Cynthia' AND last_name = 'Muthoni'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 62.1, 6.2, 11.5, '/uploads/measurements/cynthia_001.jpg', 'Severe malnutrition, immediate intervention needed', -2.8, -3.2, -2.5, 'SEVERE_MALNUTRITION', '2024-02-01 08:30:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Cynthia' AND last_name = 'Muthoni'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 63.2, 6.5, 11.8, '/uploads/measurements/cynthia_002.jpg', 'Therapeutic feeding started, slow improvement', -2.5, -2.9, -2.2, 'SEVERE_MALNUTRITION', '2024-03-01 09:15:00', NOW(), NOW()),

-- Daniel's measurements (good recovery)
((SELECT id FROM children WHERE first_name = 'Daniel' AND last_name = 'Kipchoge'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 78.5, 10.2, 13.5, '/uploads/measurements/daniel_001.jpg', 'Previously malnourished, now recovering well', -1.2, -0.8, -0.3, 'NORMAL', '2024-01-20 11:30:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Daniel' AND last_name = 'Kipchoge'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 80.1, 10.8, 14.2, '/uploads/measurements/daniel_002.jpg', 'Excellent recovery progress', -0.8, -0.4, 0.1, 'NORMAL', '2024-02-20 12:15:00', NOW(), NOW()),

-- Esther's measurements (normal)
((SELECT id FROM children WHERE first_name = 'Esther' AND last_name = 'Wangari'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 79.2, 11.5, 14.8, '/uploads/measurements/esther_001.jpg', 'Healthy toddler, active and playful', 0.5, 0.8, 0.6, 'NORMAL', '2024-02-05 15:45:00', NOW(), NOW()),

-- Felix's measurements (monitoring)
((SELECT id FROM children WHERE first_name = 'Felix' AND last_name = 'Mutua'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 77.8, 9.8, 13.1, '/uploads/measurements/felix_001.jpg', 'Borderline measurements, close monitoring', -1.9, -1.7, -0.8, 'MODERATE_MALNUTRITION', '2024-02-10 10:30:00', NOW(), NOW()),

-- Gloria's measurements (excellent)
((SELECT id FROM children WHERE first_name = 'Gloria' AND last_name = 'Chebet'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 88.5, 13.8, 15.2, '/uploads/measurements/gloria_001.jpg', 'Excellent growth, well above average', 1.2, 1.5, 0.8, 'NORMAL', '2024-01-25 13:20:00', NOW(), NOW()),
((SELECT id FROM children WHERE first_name = 'Gloria' AND last_name = 'Chebet'), (SELECT id FROM users WHERE email = 'chw5@community.ke'), 90.2, 14.5, 15.8, '/uploads/measurements/gloria_002.jpg', 'Continued excellent development', 1.3, 1.6, 0.9, 'NORMAL', '2024-02-25 14:10:00', NOW(), NOW()),

-- Henry's measurements (concerning)
((SELECT id FROM children WHERE first_name = 'Henry' AND last_name = 'Ochieng'), (SELECT id FROM users WHERE email = 'chw2@community.ke'), 84.2, 10.5, 12.8, '/uploads/measurements/henry_001.jpg', 'Growth faltering detected, family counseling needed', -2.2, -2.5, -1.8, 'MODERATE_MALNUTRITION', '2024-03-05 16:30:00', NOW(), NOW()),

-- Irene's measurements (normal)
((SELECT id FROM children WHERE first_name = 'Irene' AND last_name = 'Njeri'), (SELECT id FROM users WHERE email = 'chw1@community.ke'), 86.8, 12.2, 14.5, '/uploads/measurements/irene_001.jpg', 'Normal development, good family support', 0.2, 0.4, 0.3, 'NORMAL', '2024-02-28 11:45:00', NOW(), NOW()),

-- Joseph's measurements (Uganda)
((SELECT id FROM children WHERE first_name = 'Joseph' AND last_name = 'Mukasa'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 81.5, 11.8, 14.1, '/uploads/measurements/joseph_001.jpg', 'Good growth in Uganda program', 0.1, 0.3, 0.2, 'NORMAL', '2024-02-12 09:20:00', NOW(), NOW()),

-- Kimberly's measurements (Uganda)
((SELECT id FROM children WHERE first_name = 'Kimberly' AND last_name = 'Namatovu'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 69.5, 8.9, 13.8, '/uploads/measurements/kimberly_001.jpg', 'New enrollment, baseline normal', -0.1, 0.2, 0.4, 'NORMAL', '2024-03-15 10:30:00', NOW(), NOW()),

-- Lawrence's measurements (Uganda)
((SELECT id FROM children WHERE first_name = 'Lawrence' AND last_name = 'Ssemakula'), (SELECT id FROM users WHERE email = 'chw3@community.ug'), 85.2, 11.2, 13.5, '/uploads/measurements/lawrence_001.jpg', 'Recovering from previous malnutrition', -1.5, -1.2, -0.6, 'NORMAL', '2024-01-30 14:15:00', NOW(), NOW()),

-- Maria's measurements (Tanzania)
((SELECT id FROM children WHERE first_name = 'Maria' AND last_name = 'Mwamba'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 72.8, 9.5, 13.9, '/uploads/measurements/maria_001.jpg', 'Good progress in Tanzania program', 0.3, 0.5, 0.4, 'NORMAL', '2024-02-20 12:45:00', NOW(), NOW()),

-- Nathan's measurements (Tanzania)
((SELECT id FROM children WHERE first_name = 'Nathan' AND last_name = 'Kimaro'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 80.8, 10.8, 13.2, '/uploads/measurements/nathan_001.jpg', 'Mild stunting, nutrition education provided', -1.8, -1.5, -0.2, 'MODERATE_MALNUTRITION', '2024-03-01 11:20:00', NOW(), NOW()),

-- Olivia's measurements (Tanzania)
((SELECT id FROM children WHERE first_name = 'Olivia' AND last_name = 'Massawe'), (SELECT id FROM users WHERE email = 'chw4@community.tz'), 87.5, 13.2, 15.1, '/uploads/measurements/olivia_001.jpg', 'Excellent development, role model case', 0.8, 1.1, 0.7, 'NORMAL', '2024-02-15 15:30:00', NOW(), NOW());

-- Summary of additional data
SELECT 'Additional Demo Data Added Successfully!' as status;
SELECT 'Total Children Now:' as category, COUNT(*) as count FROM children;
SELECT 'Total Measurements Now:' as category, COUNT(*) as count FROM measurements;
SELECT 'Children by Nutritional Status:' as category, nutritional_status, COUNT(*) as count 
FROM measurements m1 
WHERE m1.measured_at = (SELECT MAX(m2.measured_at) FROM measurements m2 WHERE m2.child_id = m1.child_id)
GROUP BY nutritional_status;