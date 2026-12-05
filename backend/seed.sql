-- Fictional demo users
INSERT INTO users
(full_name, email, password_hash, role, department, is_verified)
VALUES
('Selamawit Tadesse', 'selam.demo@aau.edu.et', 'demo_hash', 'STUDENT', 'Information Systems', TRUE),
('Hanna Bekele', 'hanna.demo@aau.edu.et', 'demo_hash', 'STUDENT', 'Computer Science', TRUE),
('Mekdes Alemu', 'mekdes.demo@aau.edu.et', 'demo_hash', 'ACADEMIC_ADMIN', 'Academic Affairs', TRUE),
('Tigist Girma', 'tigist.demo@aau.edu.et', 'demo_hash', 'SAFEGUARDING_OFFICER', 'Safeguarding Office', TRUE),
('Rahel Yohannes', 'rahel.demo@aau.edu.et', 'demo_hash', 'MENTOR', 'Information Systems', FALSE)
ON CONFLICT (email) DO NOTHING;

-- Fictional academic and safeguarding cases
INSERT INTO cases
(tracking_code, track, category, course_or_subject, accused_staff,
 description, is_anonymous, student_id, assigned_officer_id, status, sla_deadline)
VALUES
(
'EHT-2026-1042', 'ACADEMIC', 'Missing Grade',
'INSY-402: Enterprise Systems', 'Demo Lecturer A',
'Final examination grade is missing from the student portal.',
FALSE,
(SELECT id FROM users WHERE email = 'selam.demo@aau.edu.et'),
(SELECT id FROM users WHERE email = 'mekdes.demo@aau.edu.et'),
'IN_REVIEW', NOW() + INTERVAL '5 days'
),
(
'EHT-2026-1089', 'ACADEMIC', 'Calculation Error',
'COSC-204: Data Structures', 'Demo Lecturer B',
'Student requests a review of an apparent grade calculation error.',
FALSE,
(SELECT id FROM users WHERE email = 'hanna.demo@aau.edu.et'),
NULL, 'SUBMITTED', NOW() + INTERVAL '6 days'
),
(
'EHT-2026-1104', 'ACADEMIC', 'Independent Re-grade',
'MATH-102: Calculus II', 'Demo Lecturer C',
'Student requests an independent second-marker review.',
FALSE,
(SELECT id FROM users WHERE email = 'selam.demo@aau.edu.et'),
(SELECT id FROM users WHERE email = 'mekdes.demo@aau.edu.et'),
'ESCALATED', NOW() - INTERVAL '1 day'
),
(
'EHT-2026-9012', 'SAFEGUARDING', 'Inappropriate Academic Pressure',
'Course Lab Assessment', 'Demo Staff Member',
'Fictional confidential report concerning inappropriate academic pressure.',
TRUE, NULL,
(SELECT id FROM users WHERE email = 'tigist.demo@aau.edu.et'),
'IN_REVIEW', NOW() + INTERVAL '2 days'
),
(
'EHT-2026-9035', 'SAFEGUARDING', 'Campus Harassment',
'Main Campus', 'Unknown',
'Fictional confidential report concerning harassment in a campus area.',
TRUE, NULL, NULL, 'SUBMITTED', NOW() + INTERVAL '3 days'
)
ON CONFLICT (tracking_code) DO NOTHING;

INSERT INTO audit_logs
(actor_name, actor_role, action, case_code)
VALUES
('Demo Academic Admin', 'ACADEMIC_ADMIN',
 'Assigned an academic case for review', 'EHT-2026-1042'),
('Demo Safeguarding Officer', 'SAFEGUARDING_OFFICER',
 'Opened a confidential demo case', 'EHT-2026-9012'),
('Demo System', 'SYSTEM',
 'Demonstration of overdue case escalation', 'EHT-2026-1104');
