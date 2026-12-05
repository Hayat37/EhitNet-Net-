const { pool } = require("../config/database");
const { success } = require("../utils/response");

async function create(req, res, next) {
  try {
    const reason = String(req.body.reason || "").trim();
    if (!reason || reason.length > 100) return res.status(400).json({ status:"error", message:"A valid report reason is required" });
    const values = [
      req.user.id,
      req.body.reportedUserId || null,
      req.body.communityId || null,
      req.body.postId || null,
      req.body.commentId || null,
      reason,
      String(req.body.description || "").trim().slice(0,2000) || null,
    ];
    const result = await pool.query(
      `INSERT INTO reports (reporter_id,reported_user_id,community_id,post_id,comment_id,reason,description)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id,reason,status,created_at`,
      values,
    );
    return success(res, 201, "Report submitted", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function listAdmin(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const result = await pool.query(
      `SELECT r.*,u.full_name AS reporter_name FROM reports r JOIN users u ON u.id=r.reporter_id
       ORDER BY r.created_at DESC LIMIT $1 OFFSET $2`,
      [limit,offset],
    );
    return success(res, 200, "Reports", result.rows);
  } catch (error) {
    next(error);
  }
}

async function getAdmin(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT r.*,u.full_name AS reporter_name FROM reports r JOIN users u ON u.id=r.reporter_id WHERE r.id=$1`,
      [req.params.id],
    );
    if (!result.rowCount) return res.status(404).json({ status:"error", message:"Report not found" });
    return success(res, 200, "Report", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function updateAdmin(req, res, next) {
  try {
    const status = req.body.status;
    if (!["PENDING","UNDER_REVIEW","RESOLVED","DISMISSED"].includes(status)) {
      return res.status(400).json({ status:"error", message:"Invalid report status" });
    }
    const result = await pool.query(
      `UPDATE reports SET status=$1,reviewed_by=$2,reviewed_at=CASE WHEN $1 IN ('RESOLVED','DISMISSED') THEN NOW() ELSE reviewed_at END
       WHERE id=$3 RETURNING *`,
      [status,req.user.id,req.params.id],
    );
    if (!result.rowCount) return res.status(404).json({ status:"error", message:"Report not found" });
    return success(res, 200, "Report updated", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function moderationAction(req, res, next) {
  try {
    const { actionType, reason, targetUserId, communityId, postId } = req.body;
    if (!actionType) return res.status(400).json({ status:"error", message:"actionType is required" });
    const result = await pool.query(
      `INSERT INTO moderation_actions (moderator_id,target_user_id,community_id,post_id,action_type,reason)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user.id,targetUserId || null,communityId || null,postId || null,actionType,reason || null],
    );
    return success(res, 201, "Moderation action recorded", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

module.exports = { create, listAdmin, getAdmin, updateAdmin, moderationAction };
