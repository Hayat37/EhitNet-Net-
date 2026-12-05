const { pool } = require("../config/database");
const { success } = require("../utils/response");

async function list(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT c.*,u.full_name AS author_name FROM comments c JOIN users u ON u.id=c.author_id
       WHERE c.post_id=$1 AND c.status='ACTIVE' ORDER BY c.created_at`,
      [req.params.id],
    );
    return success(res, 200, "Comments", result.rows);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const content = String(req.body.content || "").trim();
    if (!content || content.length > 500) return res.status(400).json({ status:"error", message:"Comment content must contain 1 to 500 characters" });
    const post = await pool.query("SELECT community_id FROM posts WHERE id=$1 AND status='ACTIVE'", [req.params.id]);
    if (!post.rowCount) return res.status(404).json({ status:"error", message:"Post not found" });
    const member = await pool.query("SELECT 1 FROM community_members WHERE community_id=$1 AND user_id=$2 AND status='APPROVED'", [post.rows[0].community_id, req.user.id]);
    if (!member.rowCount) return res.status(403).json({ status:"error", message:"Approved community membership is required" });
    const result = await pool.query(
      "INSERT INTO comments (post_id,author_id,parent_comment_id,content) VALUES ($1,$2,$3,$4) RETURNING *",
      [req.params.id, req.user.id, req.body.parentCommentId || null, content],
    );
    return success(res, 201, "Comment created", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const content = String(req.body.content || "").trim();
    if (!content || content.length > 500) return res.status(400).json({ status:"error", message:"Comment content must contain 1 to 500 characters" });
    const existing = await pool.query("SELECT author_id FROM comments WHERE id=$1", [req.params.id]);
    if (!existing.rowCount) return res.status(404).json({ status:"error", message:"Comment not found" });
    if (existing.rows[0].author_id !== req.user.id) return res.status(403).json({ status:"error", message:"Only the comment author can edit this comment" });
    const result = await pool.query("UPDATE comments SET content=$1,updated_at=NOW() WHERE id=$2 RETURNING *", [content,req.params.id]);
    return success(res, 200, "Comment updated", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const existing = await pool.query("SELECT author_id FROM comments WHERE id=$1", [req.params.id]);
    if (!existing.rowCount) return res.status(404).json({ status:"error", message:"Comment not found" });
    if (existing.rows[0].author_id !== req.user.id && !["ACADEMIC_ADMIN","SAFEGUARD_ADMIN"].includes(req.user.role)) return res.status(403).json({ status:"error", message:"Only the comment author or an administrator can delete this comment" });
    await pool.query("UPDATE comments SET status='REMOVED',updated_at=NOW() WHERE id=$1", [req.params.id]);
    return success(res, 200, "Comment deleted", null);
  } catch (error) {
    next(error);
  }
}

module.exports = { list, create, update, remove };
