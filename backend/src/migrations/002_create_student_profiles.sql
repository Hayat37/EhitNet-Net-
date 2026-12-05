CREATE TABLE IF NOT EXISTS student_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  student_id VARCHAR(50) UNIQUE,
  department VARCHAR(120),
  faculty VARCHAR(120),
  year_of_study VARCHAR(30),
  bio VARCHAR(1000),
  profile_picture_url TEXT,
  phone_number VARCHAR(40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (year_of_study IS NULL OR year_of_study IN ('1st Year','2nd Year','3rd Year','4th Year','Postgraduate','Other'))
);
