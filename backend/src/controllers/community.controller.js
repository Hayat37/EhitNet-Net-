const { pool } = require("../config/database");
const { success } = require("../utils/response");

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function list(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const result = await pool.query(
      `SELECT c.*, COUNT(cm.id) FILTER (WHERE cm.status = 'APPROVED') AS member_count
       FROM communities c LEFT JOIN community_members cm ON cm.community_id = c.id
       WHERE c.status = 'ACTIVE'
       GROUP BY c.id ORDER BY c.created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    return success(res, 200, "Communities", result.rows);
  } catch (error) {
    next(error);
  }
}

async function search(req, res, next) {
  try {
    const query = String(req.query.q || "").trim();
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const result = await pool.query(
      `SELECT c.*, COUNT(cm.id) FILTER (WHERE cm.status = 'APPROVED') AS member_count
       FROM communities c LEFT JOIN community_members cm ON cm.community_id = c.id
       WHERE c.status = 'ACTIVE' AND ($1 = '' OR c.name ILIKE '%' || $1 || '%' OR c.description ILIKE '%' || $1 || '%' OR c.category ILIKE '%' || $1 || '%')
       GROUP BY c.id ORDER BY c.name LIMIT $2`,
      [query, limit],
    );
    return success(res, 200, "Search results", result.rows);
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT c.*, COUNT(cm.id) FILTER (WHERE cm.status = 'APPROVED') AS member_count
       FROM communities c LEFT JOIN community_members cm ON cm.community_id = c.id
       WHERE c.id = $1 GROUP BY c.id`,
      [req.params.id],
    );
    if (!result.rowCount) return res.status(404).json({ status: "error", message: "Community not found" });
    return success(res, 200, "Community", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const { name, description, category, coverImageUrl, isPrivate } = req.body;
    const result = await pool.query(
      `INSERT INTO communities (name, slug, description, category, cover_image_url, created_by, is_private)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [name.trim(), slugify(name), description.trim(), category.trim(), coverImageUrl || null, req.user.id, Boolean(isPrivate)],
    );
    const community = result.rows[0];
    await pool.query(
      `INSERT INTO community_members (community_id,user_id,membership_role,status) VALUES ($1,$2,'OWNER','APPROVED')`,
      [community.id, req.user.id],
    );
    return success(res, 201, "Community created", community);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const owner = await pool.query(
      `SELECT 1 FROM community_members WHERE community_id=$1 AND user_id=$2 AND membership_role IN ('OWNER','MODERATOR')`,
      [req.params.id, req.user.id],
    );
    if (!owner.rowCount && req.user.role !== "SAFEGUARD_ADMIN") {
      return res.status(403).json({ status: "error", message: "Community moderation permission required" });
    }
    const fields = [];
    const values = [];
    for (const [key, column] of [["name","name"],["description","description"],["category","category"],["coverImageUrl","cover_image_url"],["isPrivate","is_private"],["status","status"]]) {
      if (req.body[key] !== undefined) {
        values.push(req.body[key]);
        fields.push(`${column} = $${values.length}`);
      }
    }
    if (!fields.length) return success(res, 200, "No community changes", null);
    values.push(req.params.id);
    const result = await pool.query(`UPDATE communities SET ${fields.join(",")}, updated_at=NOW() WHERE id=$${values.length} RETURNING *`, values);
    if (!result.rowCount) return res.status(404).json({ status: "error", message: "Community not found" });
    return success(res, 200, "Community updated", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const owner = await pool.query(
      `SELECT 1 FROM community_members WHERE community_id=$1 AND user_id=$2 AND membership_role='OWNER'`,
      [req.params.id, req.user.id],
    );
    if (!owner.rowCount && req.user.role !== "SAFEGUARD_ADMIN") return res.status(403).json({ status: "error", message: "Community owner permission required" });
    const result = await pool.query("UPDATE communities SET status='SUSPENDED', updated_at=NOW() WHERE id=$1 RETURNING *", [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ status: "error", message: "Community not found" });
    return success(res, 200, "Community suspended", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function join(req, res, next) {
  try {
    const community = await pool.query("SELECT is_private FROM communities WHERE id=$1 AND status='ACTIVE'", [req.params.id]);
    if (!community.rowCount) return res.status(404).json({ status: "error", message: "Community not found" });
    const status = community.rows[0].is_private ? "PENDING" : "APPROVED";
    const result = await pool.query(
      `INSERT INTO community_members (community_id,user_id,status) VALUES ($1,$2,$3)
       ON CONFLICT (community_id,user_id) DO UPDATE SET status=EXCLUDED.status, joined_at=CASE WHEN EXCLUDED.status='APPROVED' THEN NOW() ELSE community_members.joined_at END
       RETURNING *`,
      [req.params.id, req.user.id, status],
    );
    return success(res, 200, status === "PENDING" ? "Membership pending approval" : "Joined community", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function leave(req, res, next) {
  try {
    const result = await pool.query(
      "UPDATE community_members SET status='LEFT', joined_at=NOW() WHERE community_id=$1 AND user_id=$2 RETURNING *",
      [req.params.id, req.user.id],
    );
    if (!result.rowCount) return res.status(404).json({ status: "error", message: "Membership not found" });
    return success(res, 200, "Left community", result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function members(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT cm.id,cm.membership_role,cm.status,cm.joined_at,u.id AS user_id,u.full_name,u.email
       FROM community_members cm JOIN users u ON u.id=cm.user_id
       WHERE cm.community_id=$1 ORDER BY cm.joined_at`,
      [req.params.id],
    );
    return success(res, 200, "Community members", result.rows);
  } catch (error) {
    next(error);
  }
}

async function membership(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT * FROM community_members WHERE community_id=$1 AND user_id=$2",
      [req.params.id, req.user.id],
    );
    return success(res, 200, "Membership", result.rows[0] || null);
  } catch (error) {
    next(error);
  }
}

module.exports = { list, search, getById, create, update, remove, join, leave, members, membership };
