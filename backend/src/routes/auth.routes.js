const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const pool = require("../config/db");

const router = express.Router();
const ALLOWED_ROLES = ["STUDENT", "PSYCHIATRIST", "ACADEMIC_ADMIN", "SAFEGUARDING_OFFICER"];

async function ensureUsersSchema() {
  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS student_or_staff_id VARCHAR(60);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS year_of_study VARCHAR(30);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS specialty_or_title VARCHAR(120);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS id_card_url TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_status VARCHAR(30) DEFAULT 'PENDING';
  `);
  await pool.query(`
    INSERT INTO users (full_name, email, password_hash, role, department, student_or_staff_id, year_of_study, specialty_or_title, is_verified, verification_status)
    VALUES
      ('Selamawit Tadesse', 'selamawit.t@campus.edu.et', 'demo123', 'STUDENT', 'Information Systems', 'UGR/4821/16', 'Year 1', NULL, TRUE, 'VERIFIED'),
      ('Dr. Hana Bekele', 'hana.psych@campus.edu.et', 'demo123', 'PSYCHIATRIST', 'Student Counseling & Psychiatry Center', 'MED-PSY-209', NULL, 'Clinical Psychiatrist • Trauma & Student Wellness', TRUE, 'VERIFIED'),
      ('Dr. Mekdes Alemu', 'mekdes.admin@campus.edu.et', 'demo123', 'ACADEMIC_ADMIN', 'Faculty of Informatics', 'STF-ACA-104', NULL, 'Associate Dean for Academic Affairs', TRUE, 'VERIFIED'),
      ('W/ro Tigist Girma', 'tigist.safe@campus.edu.et', 'demo123', 'SAFEGUARDING_OFFICER', 'Gender & Safeguarding Directorate', 'STF-SAF-012', NULL, 'Lead Safeguarding Officer', TRUE, 'VERIFIED')
    ON CONFLICT (email) DO UPDATE SET
      role = EXCLUDED.role,
      department = EXCLUDED.department,
      student_or_staff_id = EXCLUDED.student_or_staff_id,
      year_of_study = EXCLUDED.year_of_study,
      specialty_or_title = EXCLUDED.specialty_or_title,
      is_verified = TRUE,
      verification_status = 'VERIFIED';
  `);
}

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(plain, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(plain, stored) {
  if (!stored) return false;
  if (!stored.includes(":")) return plain === stored;
  const [salt, key] = stored.split(":");
  const hashBuffer = crypto.scryptSync(plain, salt, 64);
  const keyBuffer = Buffer.from(key, "hex");
  return keyBuffer.length === hashBuffer.length && crypto.timingSafeEqual(keyBuffer, hashBuffer);
}

function saveIdCardFile(dataUrl, email) {
  if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) return null;
  const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp)|application\/pdf);base64,(.+)$/);
  if (!match) return null;
  const ext = match[1] === "application/pdf" ? "pdf" : match[2] === "jpeg" ? "jpg" : match[2];
  const safeSlug = email.replace(/[^a-zA-Z0-9]/g, "_").slice(0, 30);
  const filename = `${safeSlug}_${Date.now()}.${ext}`;
  const uploadDir = path.join(__dirname, "../../uploads/ids");
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, filename), Buffer.from(match[3], "base64"));
  return `/uploads/ids/${filename}`;
}

router.post("/register", async (req, res) => {
  try {
    // schema already migrated
    const {
      fullName,
      email,
      password,
      role,
      department,
      studentOrStaffId,
      yearOfStudy,
      specialtyOrTitle,
      idCardDataUrl,
    } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: "Full name, university email, password, and role are required." });
    }
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ error: "Invalid campus role selected." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists. Please sign in." });
    }

    const idCardUrl = saveIdCardFile(idCardDataUrl, cleanEmail);
    const passwordHash = hashPassword(password);
    const verificationStatus = idCardUrl ? "ID_SUBMITTED" : "PENDING";

    const result = await pool.query(
      `INSERT INTO users
        (full_name, email, password_hash, role, department, student_or_staff_id, year_of_study, specialty_or_title, id_card_url, is_verified, verification_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, FALSE, $10)
       RETURNING id, full_name, email, role, department, student_or_staff_id, year_of_study, specialty_or_title, id_card_url, is_verified, verification_status`,
      [
        fullName.trim(),
        cleanEmail,
        passwordHash,
        role,
        department || (role === "PSYCHIATRIST" ? "Student Counseling & Psychiatry Center" : null),
        studentOrStaffId || null,
        role === "STUDENT" ? yearOfStudy : null,
        specialtyOrTitle || null,
        idCardUrl,
        verificationStatus,
      ]
    );

    const user = result.rows[0];
    res.status(201).json({ user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: err.message || "Failed to complete registration." });
  }
});

router.post("/login", async (req, res) => {
  try {
    // schema already migrated
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role, department, student_or_staff_id, year_of_study, specialty_or_title, id_card_url, is_verified, verification_status
       FROM users WHERE email = $1`,
      [cleanEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "No campus account found with that email." });
    }

    const user = result.rows[0];
    if (role && user.role !== role) {
      return res.status(403).json({
        error: `This email belongs to ${user.role.replace("_", " ")}. Switch the top role tab or click "Use demo".`,
      });
    }

    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    delete user.password_hash;
    res.json({ user });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: err.message || "Sign-in failed." });
  }
});

module.exports = router;
