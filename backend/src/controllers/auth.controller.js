const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/database");
const { success } = require("../utils/response");

function signToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "8h" });
}

async function register(req, res, next) {
  try {
    const { fullName, email, password } = req.body;
    const role = "STUDENT";
    if (String(password).length < 8) {
      return res.status(400).json({ status: "error", message: "Password must be at least 8 characters" });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, role, is_active, email_verified, created_at`,
      [fullName.trim(), email.trim().toLowerCase(), passwordHash, role],
    );
    const user = result.rows[0];
    if (role === "STUDENT") {
      await pool.query("INSERT INTO student_profiles (user_id) VALUES ($1)", [user.id]);
    }
    return success(res, 201, "Account created", { user, token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await pool.query(
      "SELECT id, full_name, email, password_hash, role, is_active FROM users WHERE email = $1",
      [email.trim().toLowerCase()],
    );
    if (result.rowCount !== 1 || !(await bcrypt.compare(password, result.rows[0].password_hash))) {
      return res.status(401).json({ status: "error", message: "Invalid email or password" });
    }
    if (!result.rows[0].is_active) {
      return res.status(403).json({ status: "error", message: "Account is inactive" });
    }
    const user = result.rows[0];
    delete user.password_hash;
    return success(res, 200, "Login successful", { user, token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  return success(res, 200, "Current user", { user: req.user });
}

async function logout(req, res) {
  return success(res, 200, "Logout successful", null);
}

module.exports = { register, login, me, logout };
