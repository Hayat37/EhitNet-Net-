const { pool } = require("../config/database");
const { success } = require("../utils/response");

async function approvedMember(client, communityId, userId) {
  const result = await client.query(
    "SELECT 1 FROM community_members WHERE community_id=$1 AND user_id=$2 AND status='APPROVED'",
    [communityId, userId],
  );
  return result.rowCount === 1;
}

async function list(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const result = await pool.query(
      `SELECT p.*, u.full_name AS author_name,
              (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id=p.id) AS like_count,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id AND c.status='ACTIVE') AS comment_count
       FROM posts p JOIN users u ON u.id=p.author_id
       WHERE p.community_id=$1 AND p.status='ACTIVE'
       ORDER BY p.is_pinned DESC, p.created_at DESC LIMIT $2 OFFSET $3`,
      [req.params.id, limit, offset],
    );
    return success(res, 200, "Community posts", result.rows);
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT p.*,u.full_name AS author_name,
       (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id=p.id) AS like_count
       FROM posts p JOIN users u ON u.id=p.author_id WHERE p.id=$1`,
      [req.params.id],
    );
    if (!result.rowCount) return res.status(404).json({ status:"error", message:"Post not found" });
    return success(res, 200, "Post", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    if (!await approvedMember(pool, req.params.id, req.user.id)) {
      return res.status(403).json({ status:"error", message:"Approved community membership is required" });
    }
    const content = String(req.body.content || "").trim();
    if (!content || content.length > 1000) return res.status(400).json({ status:"error", message:"Post content must contain 1 to 1000 characters" });
    const result = await pool.query(
      `INSERT INTO posts (community_id,author_id,content,post_type,attachment_url,is_pinned)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.params.id, req.user.id, content, req.body.postType || "TEXT", req.body.attachmentUrl || null, Boolean(req.body.isPinned)],
    );
    return success(res, 201, "Post created", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const content = req.body.content === undefined ? undefined : String(req.body.content).trim();
    if (content !== undefined && (!content || content.length > 1000)) return res.status(400).json({ status:"error", message:"Post content must contain 1 to 1000 characters" });
    const existing = await pool.query("SELECT author_id FROM posts WHERE id=$1", [req.params.id]);
    if (!existing.rowCount) return res.status(404).json({ status:"error", message:"Post not found" });
    if (existing.rows[0].author_id !== req.user.id && !["ACADEMIC_ADMIN","SAFEGUARD_ADMIN"].includes(req.user.role)) {
      return res.status(403).json({ status:"error", message:"Only the post author or an administrator can edit this post" });
    }
    const fields = [];
    const values = [];
    if (content !== undefined) { values.push(content); fields.push(`content=$${values.length}`); }
    if (req.body.attachmentUrl !== undefined) { values.push(req.body.attachmentUrl); fields.push(`attachment_url=$${values.length}`); }
    if (req.body.isPinned !== undefined) { values.push(Boolean(req.body.isPinned)); fields.push(`is_pinned=$${values.length}`); }
    if (!fields.length) return success(res, 200, "No post changes", null);
    values.push(req.params.id);
    const result = await pool.query(`UPDATE posts SET ${fields.join(",")},updated_at=NOW() WHERE id=$${values.length} RETURNING *`, values);
    return success(res, 200, "Post updated", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const existing = await pool.query("SELECT author_id FROM posts WHERE id=$1", [req.params.id]);
    if (!existing.rowCount) return res.status(404).json({ status:"error", message:"Post not found" });
    if (existing.rows[0].author_id !== req.user.id && !["ACADEMIC_ADMIN","SAFEGUARD_ADMIN"].includes(req.user.role)) {
      return res.status(403).json({ status:"error", message:"Only the post author or an administrator can delete this post" });
    }
    await pool.query("UPDATE posts SET status='REMOVED',updated_at=NOW() WHERE id=$1", [req.params.id]);
    return success(res, 200, "Post deleted", null);
  } catch (error) {
    next(error);
  }
}

async function like(req, res, next) {
  try {
    await pool.query("INSERT INTO post_likes (post_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [req.params.id, req.user.id]);
    const result = await pool.query("SELECT COUNT(*)::INTEGER AS like_count FROM post_likes WHERE post_id=$1", [req.params.id]);
    return success(res, 200, "Post liked", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function unlike(req, res, next) {
  try {
    await pool.query("DELETE FROM post_likes WHERE post_id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    const result = await pool.query("SELECT COUNT(*)::INTEGER AS like_count FROM post_likes WHERE post_id=$1", [req.params.id]);
    return success(res, 200, "Post unliked", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

module.exports = { list, getById, create, update, remove, like, unlike };
