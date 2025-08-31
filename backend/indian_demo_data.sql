-- Additional Indian Children Demo Data
-- Based on research showing WHO standards are applicable but with some population-specific considerations
-- Indian children may show slightly different growth patterns, especially in weight-for-height ratios

-- Insert Indian children with realistic Indian names and growth patterns
INSERT INTO children (first_name, last_name, date_of_birth, gender, guardian_name, guardian_phone, address, program_id, created_at, updated_at) VALUES
('Aarav', 'Sharma', '2021-03-15', 'MALE', 'Priya Sharma', '+91-9876543210', 'Mumbai, Maharashtra', 1, NOW(), NOW()),
('Ananya', 'Patel', '2020-08-22', 'FEMALE', 'Rajesh Patel', '+91-9876543211', 'Ahmedabad, Gujarat', 1, NOW(), NOW()),
('Arjun', 'Singh', '2019-12-10', 'MALE', 'Sunita Singh', '+91-9876543212', 'Delhi, India', 2, NOW(), NOW()),
('Diya', 'Gupta', '2021-06-05', 'FEMALE', 'Amit Gupta', '+91-9876543213', 'Bangalore, Karnataka', 2, NOW(), NOW()),
('Ishaan', 'Kumar', '2020-11-18', 'MALE', 'Meera Kumar', '+91-9876543214', 'Chennai, Tamil Nadu', 1, NOW(), NOW()),
('Kavya', 'Reddy', '2019-09-30', 'FEMALE', 'Venkat Reddy', '+91-9876543215', 'Hyderabad, Telangana', 2, NOW(), NOW()),
('Rohan', 'Joshi', '2021-01-25', 'MALE', 'Neha Joshi', '+91-9876543216', 'Pune, Maharashtra', 1, NOW(), NOW()),
('Saanvi', 'Iyer', '2020-04-12', 'FEMALE', 'Ravi Iyer', '+91-9876543217', 'Kochi, Kerala', 2, NOW(), NOW()),
('Vihaan', 'Agarwal', '2019-07-08', 'MALE', 'Pooja Agarwal', '+91-9876543218', 'Kolkata, West Bengal', 1, NOW(), NOW()),
('Zara', 'Khan', '2021-05-20', 'FEMALE', 'Farid Khan', '+91-9876543219', 'Lucknow, Uttar Pradesh', 2, NOW(), NOW()),
('Advait', 'Nair', '2020-10-03', 'MALE', 'Lakshmi Nair', '+91-9876543220', 'Thiruvananthapuram, Kerala', 1, NOW(), NOW()),
('Myra', 'Chopra', '2019-11-14', 'FEMALE', 'Vikram Chopra', '+91-9876543221', 'Chandigarh, India', 2, NOW(), NOW()),
('Reyansh', 'Verma', '2021-02-28', 'MALE', 'Shalini Verma', '+91-9876543222', 'Jaipur, Rajasthan', 1, NOW(), NOW()),
('Kiara', 'Malhotra', '2020-07-16', 'FEMALE', 'Rohit Malhotra', '+91-9876543223', 'Gurgaon, Haryana', 2, NOW(), NOW()),
('Ayaan', 'Sinha', '2019-05-11', 'MALE', 'Ritu Sinha', '+91-9876543224', 'Patna, Bihar', 1, NOW(), NOW());

-- Get the IDs of the newly inserted Indian children
-- Note: These measurements reflect WHO standards but account for Indian population characteristics
-- Research shows Indian children may have slightly lower weight-for-height ratios
-- but WHO standards are still applicable and recommended by IAP for under-5 children

INSERT INTO measurements (child_id, height, weight, muac, measured_at, notes, chw_id, created_at, updated_at)
SELECT 
    c.id,
    CASE 
        -- Height measurements based on age and WHO standards with Indian population adjustments
        WHEN c.first_name = 'Aarav' THEN 95.5  -- 3.7 years, normal growth
        WHEN c.first_name = 'Ananya' THEN 102.8 -- 4.3 years, good growth
        WHEN c.first_name = 'Arjun' THEN 108.2  -- 5.1 years, normal growth
        WHEN c.first_name = 'Diya' THEN 92.1    -- 3.5 years, normal growth
        WHEN c.first_name = 'Ishaan' THEN 99.7  -- 4.2 years, normal growth
        WHEN c.first_name = 'Kavya' THEN 105.5  -- 5.2 years, normal growth
        WHEN c.first_name = 'Rohan' THEN 97.3   -- 3.9 years, normal growth
        WHEN c.first_name = 'Saanvi' THEN 101.2  -- 4.6 years, normal growth
        WHEN c.first_name = 'Vihaan' THEN 110.8 -- 5.4 years, good growth
        WHEN c.first_name = 'Zara' THEN 90.5     -- 3.6 years, normal growth
        WHEN c.first_name = 'Advait' THEN 100.1  -- 4.2 years, normal growth
        WHEN c.first_name = 'Myra' THEN 107.3  -- 5.1 years, normal growth
        WHEN c.first_name = 'Reyansh' THEN 94.8 -- 3.8 years, normal growth
        WHEN c.first_name = 'Kiara' THEN 103.5 -- 4.4 years, normal growth
        WHEN c.first_name = 'Ayaan' THEN 112.1  -- 5.6 years, good growth
    END as height,
    CASE 
        -- Weight measurements reflecting Indian population characteristics
        -- Slightly lower weight-for-height ratios as noted in research
        WHEN c.first_name = 'Aarav' THEN 14.2  -- Normal weight for height
        WHEN c.first_name = 'Ananya' THEN 16.1  -- Normal weight for height
        WHEN c.first_name = 'Arjun' THEN 17.8   -- Normal weight for height
        WHEN c.first_name = 'Diya' THEN 13.5    -- Normal weight for height
        WHEN c.first_name = 'Ishaan' THEN 15.3  -- Normal weight for height
        WHEN c.first_name = 'Kavya' THEN 16.9   -- Normal weight for height
        WHEN c.first_name = 'Rohan' THEN 14.8   -- Normal weight for height
        WHEN c.first_name = 'Saanvi' THEN 15.7   -- Normal weight for height
        WHEN c.first_name = 'Vihaan' THEN 18.5 -- Normal weight for height
        WHEN c.first_name = 'Zara' THEN 12.8     -- Normal weight for height
        WHEN c.first_name = 'Advait' THEN 15.1   -- Normal weight for height
        WHEN c.first_name = 'Myra' THEN 17.2   -- Normal weight for height
        WHEN c.first_name = 'Reyansh' THEN 14.0 -- Normal weight for height
        WHEN c.first_name = 'Kiara' THEN 16.4 -- Normal weight for height
        WHEN c.first_name = 'Ayaan' THEN 19.1   -- Normal weight for height
    END as weight,
    CASE 
        -- MUAC measurements (Mid-Upper Arm Circumference)
        WHEN c.first_name = 'Aarav' THEN 14.8
        WHEN c.first_name = 'Ananya' THEN 15.2
        WHEN c.first_name = 'Arjun' THEN 16.1
        WHEN c.first_name = 'Diya' THEN 14.5
        WHEN c.first_name = 'Ishaan' THEN 15.0
        WHEN c.first_name = 'Kavya' THEN 15.8
        WHEN c.first_name = 'Rohan' THEN 14.9
        WHEN c.first_name = 'Saanvi' THEN 15.3
        WHEN c.first_name = 'Vihaan' THEN 16.3
        WHEN c.first_name = 'Zara' THEN 14.2
        WHEN c.first_name = 'Advait' THEN 15.1
        WHEN c.first_name = 'Myra' THEN 15.7
        WHEN c.first_name = 'Reyansh' THEN 14.7
        WHEN c.first_name = 'Kiara' THEN 15.4
        WHEN c.first_name = 'Ayaan' THEN 16.5
    END as muac,
    CURRENT_DATE - INTERVAL '1 month' as measured_at,
    CASE 
        WHEN c.first_name IN ('Aarav', 'Ananya', 'Diya', 'Rohan', 'Zara', 'Reyansh') 
        THEN 'Normal growth pattern for Indian population. WHO standards applicable.'
        ELSE 'Good growth progress. Following WHO growth standards with Indian population considerations.'
    END as notes,
    1 as chw_id, -- Assuming CHW user ID 1 exists
    NOW() as created_at,
    NOW() as updated_at
FROM children c 
WHERE c.first_name IN (
    'Aarav', 'Ananya', 'Arjun', 'Diya', 'Ishaan',
    'Kavya', 'Rohan', 'Saanvi', 'Vihaan', 'Zara',
    'Advait', 'Myra', 'Reyansh', 'Kiara', 'Ayaan'
) AND c.guardian_phone LIKE '+91%';

-- Add some follow-up measurements for a few children to show growth tracking
INSERT INTO measurements (child_id, height, weight, muac, measured_at, notes, chw_id, created_at, updated_at)
SELECT 
    c.id,
    CASE 
        WHEN c.first_name = 'Aarav' THEN 96.2  -- Growth progress
        WHEN c.first_name = 'Ananya' THEN 103.5 -- Growth progress
        WHEN c.first_name = 'Arjun' THEN 109.1  -- Growth progress
        WHEN c.first_name = 'Diya' THEN 92.8    -- Growth progress
        WHEN c.first_name = 'Ishaan' THEN 100.4 -- Growth progress
    END as height,
    CASE 
        WHEN c.first_name = 'Aarav' THEN 14.6  -- Weight gain
        WHEN c.first_name = 'Ananya' THEN 16.5  -- Weight gain
        WHEN c.first_name = 'Arjun' THEN 18.2   -- Weight gain
        WHEN c.first_name = 'Diya' THEN 13.8    -- Weight gain
        WHEN c.first_name = 'Ishaan' THEN 15.7  -- Weight gain
    END as weight,
    CASE 
        WHEN c.first_name = 'Aarav' THEN 15.0
        WHEN c.first_name = 'Ananya' THEN 15.4
        WHEN c.first_name = 'Arjun' THEN 16.3
        WHEN c.first_name = 'Diya' THEN 14.7
        WHEN c.first_name = 'Ishaan' THEN 15.2
    END as muac,
    CURRENT_DATE as measured_at,
    'Follow-up measurement showing healthy growth progression according to WHO standards.' as notes,
    1 as chw_id,
    NOW() as created_at,
    NOW() as updated_at
FROM children c 
WHERE c.first_name IN ('Aarav', 'Ananya', 'Arjun', 'Diya', 'Ishaan') AND c.guardian_phone LIKE '+91%';

-- Summary of Indian demo data
SELECT 'Indian Children Demo Data Summary:' as summary;
SELECT COUNT(*) as total_indian_children FROM children WHERE guardian_phone LIKE '+91%';
SELECT COUNT(*) as total_measurements_for_indian_children 
FROM measurements m 
JOIN children c ON m.child_id = c.id 
WHERE c.guardian_phone LIKE '+91%';

-- Note: WHO growth standards are applicable to Indian children
-- Research shows IAP recommends WHO standards for under-5 children
-- Some population-specific differences exist but WHO standards remain valid