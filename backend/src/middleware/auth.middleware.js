const jwt = require("jsonwebtoken");
const { pool } = require("../config/database");

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ status: "error", message: "Authentication required" });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query(
      "SELECT id, full_name, email, role, is_active FROM users WHERE id = $1",
      [payload.userId],
    );
    if (result.rowCount !== 1 || !result.rows[0].is_active) {
      return res.status(401).json({ status: "error", message: "Invalid or inactive account" });
    }
    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ status: "error", message: "Invalid or expired token" });
  }
}

module.exports = authMiddleware;
