const { pool } = require("../config/database");
const { success } = require("../utils/response");

async function list(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const unread = req.query.unread === "true";
    const result = await pool.query(
      `SELECT * FROM notifications WHERE user_id=$1 AND ($2=false OR is_read=false)
       ORDER BY created_at DESC LIMIT $3 OFFSET $4`,
      [req.user.id, unread, limit, offset],
    );
    return success(res, 200, "Notifications", result.rows);
  } catch (error) {
    next(error);
  }
}

async function unreadCount(req, res, next) {
  try {
    const result = await pool.query("SELECT COUNT(*)::INTEGER AS unread_count FROM notifications WHERE user_id=$1 AND is_read=false", [req.user.id]);
    return success(res, 200, "Unread notification count", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function markRead(req, res, next) {
  try {
    const result = await pool.query("UPDATE notifications SET is_read=true WHERE id=$1 AND user_id=$2 RETURNING *", [req.params.id,req.user.id]);
    if (!result.rowCount) return res.status(404).json({ status:"error", message:"Notification not found" });
    return success(res, 200, "Notification marked read", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function markAllRead(req, res, next) {
  try {
    await pool.query("UPDATE notifications SET is_read=true WHERE user_id=$1 AND is_read=false", [req.user.id]);
    return success(res, 200, "All notifications marked read", null);
  } catch (error) {
    next(error);
  }
}

module.exports = { list, unreadCount, markRead, markAllRead };
