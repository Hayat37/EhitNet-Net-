-- 1. Rich Ethiopian University Users
INSERT INTO users (full_name, email, password_hash, role, department, is_verified) VALUES
('Selamawit Tadesse', 'selam.demo@aau.edu.et', 'demo_hash', 'STUDENT', 'Information Systems', TRUE),
('Hanna Bekele', 'hanna.demo@aau.edu.et', 'demo_hash', 'STUDENT', 'Computer Science', TRUE),
('Dr. Mekdes Alemu', 'mekdes.demo@aau.edu.et', 'demo_hash', 'ACADEMIC_ADMIN', 'Academic Affairs Directorate', TRUE),
('W/ro Tigist Girma', 'tigist.demo@aau.edu.et', 'demo_hash', 'SAFEGUARDING_OFFICER', 'Gender & Safeguarding Office', TRUE),
('Rahel Yohannes', 'rahel.demo@aau.edu.et', 'demo_hash', 'MENTOR', 'Information Systems (Year 4)', FALSE),
('Bethlehem Assefa', 'beth.demo@aau.edu.et', 'demo_hash', 'STUDENT', 'Software Engineering', TRUE),
('Meron Habtamu', 'meron.demo@aau.edu.et', 'demo_hash', 'STUDENT', 'Civil Engineering', TRUE),
('Dr. Hiwot Desta', 'hiwot.admin@aau.edu.et', 'demo_hash', 'ACADEMIC_ADMIN', 'Registrar & Examinations', TRUE),
('Ato Solomon Tsegaye', 'solomon.safe@aau.edu.et', 'demo_hash', 'SAFEGUARDING_OFFICER', 'Dean of Students Safeguarding', TRUE),
('kalkidan Mulugeta', 'kalkidan.mentor@aau.edu.et', 'demo_hash', 'MENTOR', 'Electrical Engineering (Year 5)', TRUE),
('Tsion Getachew', 'tsion.mentor@aau.edu.et', 'demo_hash', 'MENTOR', 'Medicine & Health Sciences (Year 4)', FALSE),
('Rediet Abebe', 'rediet.student@aau.edu.et', 'demo_hash', 'STUDENT', 'Economics', TRUE)
ON CONFLICT (email) DO NOTHING;

-- 2. Rich Academic & Safeguarding Cases
INSERT INTO cases (tracking_code, track, category, course_or_subject, accused_staff, description, is_anonymous, student_id, assigned_officer_id, status, sla_deadline) VALUES
('EHT-2026-1042', 'ACADEMIC', 'Missing Grade', 'INSY-402: Enterprise Systems', 'Ato Dawit Kebede', 'Final exam grade missing on portal despite signing attendance sheet and submitting project.', FALSE, 1, 3, 'IN_REVIEW', NOW() + INTERVAL '5 days'),
('EHT-2026-1089', 'ACADEMIC', 'Calculation Error', 'COSC-204: Data Structures', 'Dr. Solomon Haile', 'Midterm (28/30) and Lab (18/20) entered incorrectly; portal displays F instead of B+.', FALSE, 2, NULL, 'SUBMITTED', NOW() + INTERVAL '6 days'),
('EHT-2026-1104', 'ACADEMIC', 'Independent Re-grade', 'MATH-102: Calculus II', 'Ato Bereket Tesfaye', 'Requesting independent second-marker review for final exam booklet #4412.', FALSE, 1, 3, 'ESCALATED', NOW() - INTERVAL '1 day'),
('EHT-2026-1118', 'ACADEMIC', 'Missing Grade', 'SEng-301: Software Architecture', 'Ato Yonas Bekele', 'Continuous assessment (35%) omitted from final grade sheet uploaded to Registrar.', FALSE, 6, 8, 'RESOLVED', NOW() + INTERVAL '2 days'),
('EHT-2026-1125', 'ACADEMIC', 'Calculation Error', 'ECON-101: Microeconomics', 'W/ro Almaz Worku', 'Quiz 2 score of 14/15 recorded as 4/15 on department notice board.', FALSE, 12, NULL, 'SUBMITTED', NOW() + INTERVAL '7 days'),
('EHT-2026-1139', 'ACADEMIC', 'Independent Re-grade', 'CENG-202: Strength of Materials', 'Dr. Girma Tadesse', 'Answer key applied inconsistently on Question 3; requesting departmental committee review.', FALSE, 7, 8, 'IN_REVIEW', NOW() + INTERVAL '4 days'),
('EHT-2026-9012', 'SAFEGUARDING', 'Inappropriate Academic Pressure', 'Course Lab Assessment', 'Staff ID #441', 'Lecturer requested off-campus private meeting in exchange for passing lab grade.', TRUE, NULL, 4, 'IN_REVIEW', NOW() + INTERVAL '2 days'),
('EHT-2026-9035', 'SAFEGUARDING', 'Campus / Dormitory Safety Threat', 'Main Campus Dormitory Gate', 'Unknown', 'Repeated verbal harassment near evening study hall walkway after 8:30 PM.', TRUE, NULL, NULL, 'SUBMITTED', NOW() + INTERVAL '3 days'),
('EHT-2026-9048', 'SAFEGUARDING', 'Retaliation After Academic Dispute', 'Department Office Corridor', 'Staff ID #441', 'Follow-up report: student threatened with thesis delay after filing grade review.', TRUE, NULL, 4, 'ESCALATED', NOW() - INTERVAL '4 hours'),
('EHT-2026-9061', 'SAFEGUARDING', 'Sexual Harassment / Coercion', 'Advisor Consultation', 'Staff ID #219', 'Repeated unwelcome personal messages sent via Telegram outside academic hours.', FALSE, 6, 9, 'IN_REVIEW', NOW() + INTERVAL '1 day')
ON CONFLICT (tracking_code) DO NOTHING;

-- 3. Rich Audit Logs
INSERT INTO audit_logs (actor_name, actor_role, action, case_code) VALUES
('Dr. Mekdes Alemu', 'ACADEMIC_ADMIN', 'Assigned case to Academic Affairs Review Committee', 'EHT-2026-1042'),
('W/ro Tigist Girma', 'SAFEGUARDING_OFFICER', 'Opened confidential case file & verified conflict-of-interest clearance', 'EHT-2026-9012'),
('System Auto-Escalation', 'SYSTEM', 'SLA 7-day deadline breached — escalated to College Dean', 'EHT-2026-1104'),
('Dr. Hiwot Desta', 'ACADEMIC_ADMIN', 'Verified continuous assessment records & resolved grade correction', 'EHT-2026-1118'),
('System Pattern Alert', 'SYSTEM', 'Confidential review alert triggered: 2 separate reports reference Staff ID #441', 'EHT-2026-9048'),
('Ato Solomon Tsegaye', 'SAFEGUARDING_OFFICER', 'Initiated protective advisor reassignment protocol', 'EHT-2026-9061');
