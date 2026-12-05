const { pool } = require("../config/database");
const { success } = require("../utils/response");

async function getMe(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.created_at,
              sp.student_id, sp.department, sp.faculty, sp.year_of_study,
              sp.bio, sp.profile_picture_url, sp.phone_number
       FROM users u LEFT JOIN student_profiles sp ON sp.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id],
    );
    return success(res, 200, "Student profile", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function updateMe(req, res, next) {
  try {
    const allowed = ["studentId", "department", "faculty", "yearOfStudy", "bio", "profilePictureUrl", "phoneNumber"];
    const values = {
      student_id: req.body.studentId,
      department: req.body.department,
      faculty: req.body.faculty,
      year_of_study: req.body.yearOfStudy,
      bio: req.body.bio,
      profile_picture_url: req.body.profilePictureUrl,
      phone_number: req.body.phoneNumber,
    };
    const fields = Object.entries(values).filter(([key, value]) => value !== undefined);
    if (fields.length === 0) return success(res, 200, "No profile changes", null);
    const assignments = fields.map(([key], index) => `${key} = $${index + 1}`).join(", ");
    const params = fields.map(([, value]) => value);
    params.push(req.user.id);
    await pool.query(
      `UPDATE student_profiles SET ${assignments}, updated_at = NOW() WHERE user_id = $${params.length}`,
      params,
    );
    return getMe(req, res, next);
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT u.id, u.full_name, sp.department, sp.faculty, sp.year_of_study,
              sp.bio, sp.profile_picture_url
       FROM users u JOIN student_profiles sp ON sp.user_id = u.id
       WHERE u.id = $1 AND u.role = 'STUDENT' AND u.is_active = TRUE`,
      [req.params.id],
    );
    if (result.rowCount === 0) return res.status(404).json({ status: "error", message: "Student not found" });
    return success(res, 200, "Student profile", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

module.exports = { getMe, updateMe, getById };
