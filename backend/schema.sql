-- 1. Shared Users (Used by ALL 4 members)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL,
    department VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Member 2: Cases (Academic + Safeguarding)
CREATE TABLE cases (
    id SERIAL PRIMARY KEY,
    tracking_code VARCHAR(20) UNIQUE NOT NULL,
    track VARCHAR(20) NOT NULL,
    category VARCHAR(100) NOT NULL,
    course_or_subject VARCHAR(150),
    accused_staff VARCHAR(150),
    description TEXT NOT NULL,
    is_anonymous BOOLEAN DEFAULT FALSE,
    student_id INT REFERENCES users(id),
    assigned_officer_id INT REFERENCES users(id),
    status VARCHAR(30) DEFAULT 'SUBMITTED',
    sla_deadline TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Member 2: Audit Logs
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    actor_name VARCHAR(120) NOT NULL,
    actor_role VARCHAR(30) NOT NULL,
    action TEXT NOT NULL,
    case_code VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW()
);
