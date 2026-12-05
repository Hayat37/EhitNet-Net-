const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// ==================== COMMUNITIES (U04, U05) ====================

// GET /api/community?q=&category=&email=
router.get("/", async (req, res) => {
  try {
    const { q, category, email } = req.query;
    const cleanEmail = (email || "").trim().toLowerCase();
    const params = [cleanEmail];
    const conditions = [];

    if (category && category !== "ALL") {
      params.push(category);
      conditions.push(`c.category = $${params.length}`);
    }
    if (q && q.trim()) {
      params.push(`%${q.trim()}%`);
      conditions.push(
        `(c.name ILIKE $${params.length} OR c.description ILIKE $${params.length} OR c.department ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await pool.query(
      `SELECT c.*,
              EXISTS(
                SELECT 1 FROM community_members cm
                WHERE cm.community_id = c.id AND LOWER(cm.user_email) = $1
              ) AS is_member
       FROM communities c
       ${whereClause}
       ORDER BY c.member_count DESC, c.id ASC`,
      params
    );
    res.json({ communities: result.rows });
  } catch (err) {
    console.error("GET communities error:", err);
    res.status(500).json({ error: "Failed to load communities." });
  }
});

// POST /api/community/:id/toggle-join
router.post("/:id/toggle-join", async (req, res) => {
  try {
    const { id } = req.params;
    const { userEmail, userName } = req.body;
    const cleanEmail = (userEmail || "selamawit.t@campus.edu.et").trim().toLowerCase();

    const existing = await pool.query(
      "SELECT id FROM community_members WHERE community_id = $1 AND LOWER(user_email) = $2",
      [id, cleanEmail]
    );

    if (existing.rows.length > 0) {
      await pool.query("DELETE FROM community_members WHERE id = $1", [existing.rows[0].id]);
      await pool.query(
        "UPDATE communities SET member_count = GREATEST(1, member_count - 1) WHERE id = $1",
        [id]
      );
      return res.json({ joined: false });
    } else {
      await pool.query(
        "INSERT INTO community_members (community_id, user_email, user_name) VALUES ($1, $2, $3)",
        [id, cleanEmail, userName || "Student"]
      );
      await pool.query(
        "UPDATE communities SET member_count = member_count + 1 WHERE id = $1",
        [id]
      );
      return res.json({ joined: true });
    }
  } catch (err) {
    console.error("Toggle join error:", err);
    res.status(500).json({ error: "Failed to update community membership." });
  }
});

// ==================== COMMUNITY POSTS & COMMENTS (U06) ====================

// GET /api/community/posts?communityId=
router.get("/posts", async (req, res) => {
  try {
    const { communityId } = req.query;
    const params = [];
    let whereClause = "";
    if (communityId && communityId !== "ALL") {
      params.push(communityId);
      whereClause = "WHERE p.community_id = $1";
    }

    const postsRes = await pool.query(
      `SELECT p.*, c.name AS community_name
       FROM community_posts p
       JOIN communities c ON c.id = p.community_id
       ${whereClause}
       ORDER BY p.created_at DESC, p.id DESC`,
      params
    );

    const postIds = postsRes.rows.map((p) => p.id);
    let commentsByPost = {};
    if (postIds.length > 0) {
      const commentsRes = await pool.query(
        "SELECT * FROM community_comments WHERE post_id = ANY($1::int[]) ORDER BY created_at ASC",
        [postIds]
      );
      for (const cm of commentsRes.rows) {
        commentsByPost[cm.post_id] = commentsByPost[cm.post_id] || [];
        commentsByPost[cm.post_id].push(cm);
      }
    }

    const posts = postsRes.rows.map((p) => ({
      ...p,
      comments: commentsByPost[p.id] || [],
    }));
    res.json({ posts });
  } catch (err) {
    console.error("GET posts error:", err);
    res.status(500).json({ error: "Failed to load community discussions." });
  }
});

// POST /api/community/posts
router.post("/posts", async (req, res) => {
  try {
    const { communityId, authorName, authorEmail, authorBadge, title, body } = req.body;
    if (!communityId || !title || !body) {
      return res.status(400).json({ error: "Community, title, and message are required." });
    }
    const result = await pool.query(
      `INSERT INTO community_posts (community_id, author_name, author_email, author_badge, title, body)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        communityId,
        authorName || "Student",
        (authorEmail || "student@campus.edu.et").toLowerCase(),
        authorBadge || "Student Member",
        title.trim(),
        body.trim(),
      ]
    );
    res.status(201).json({ post: result.rows[0] });
  } catch (err) {
    console.error("POST community post error:", err);
    res.status(500).json({ error: "Failed to publish post." });
  }
});

// POST /api/community/posts/:id/comments
router.post("/posts/:id/comments", async (req, res) => {
  try {
    const { authorName, body } = req.body;
    if (!body || !body.trim()) {
      return res.status(400).json({ error: "Comment cannot be empty." });
    }
    const result = await pool.query(
      "INSERT INTO community_comments (post_id, author_name, body) VALUES ($1, $2, $3) RETURNING *",
      [req.params.id, authorName || "Student", body.trim()]
    );
    res.status(201).json({ comment: result.rows[0] });
  } catch (err) {
    console.error("POST comment error:", err);
    res.status(500).json({ error: "Failed to add comment." });
  }
});

// POST /api/community/posts/:id/like & /report
router.post("/posts/:id/like", async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = $1 RETURNING likes_count",
      [req.params.id]
    );
    res.json({ likes_count: result.rows[0]?.likes_count || 1 });
  } catch {
    res.status(500).json({ error: "Failed to like post." });
  }
});

router.post("/posts/:id/report", async (req, res) => {
  try {
    await pool.query("UPDATE community_posts SET is_reported = TRUE WHERE id = $1", [req.params.id]);
    await pool.query(
      "INSERT INTO audit_logs (actor_name, actor_role, action) VALUES ($1, $2, $3)",
      [req.body?.actorName || "Student", "STUDENT", `Flagged community post #${req.params.id} for moderator review`]
    );
    res.json({ reported: true });
  } catch {
    res.status(500).json({ error: "Failed to report post." });
  }
});

// ==================== DIRECT SUPPORT MESSAGING (U03) ====================

router.get("/messages", async (req, res) => {
  try {
    const { studentEmail } = req.query;
    const cleanEmail = (studentEmail || "").trim().toLowerCase();
    const result = cleanEmail
      ? await pool.query(
          "SELECT * FROM direct_messages WHERE LOWER(student_email) = $1 ORDER BY created_at ASC, id ASC",
          [cleanEmail]
        )
      : await pool.query("SELECT * FROM direct_messages ORDER BY created_at DESC, id DESC LIMIT 50");
    res.json({ messages: result.rows });
  } catch (err) {
    console.error("GET direct messages error:", err);
    res.status(500).json({ error: "Failed to load direct messages." });
  }
});

router.post("/messages", async (req, res) => {
  try {
    const { studentEmail, studentName, senderName, senderRole, topic, body } = req.body;
    if (!body || !body.trim()) {
      return res.status(400).json({ error: "Message text is required." });
    }
    const result = await pool.query(
      `INSERT INTO direct_messages (student_email, student_name, sender_name, sender_role, topic, body)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        (studentEmail || "selamawit.t@campus.edu.et").toLowerCase(),
        studentName || "Selamawit Tadesse",
        senderName || studentName || "Student",
        senderRole || "STUDENT",
        topic || "General Campus Support",
        body.trim(),
      ]
    );
    res.status(201).json({ message: result.rows[0] });
  } catch (err) {
    console.error("POST direct message error:", err);
    res.status(500).json({ error: "Failed to send message." });
  }
});

// ==================== NOTIFICATIONS (U15) ====================

router.get("/notifications", async (req, res) => {
  try {
    const cleanEmail = (req.query.email || "selamawit.t@campus.edu.et").trim().toLowerCase();
    const result = await pool.query(
      "SELECT * FROM notifications WHERE LOWER(user_email) = $1 ORDER BY created_at DESC, id DESC LIMIT 15",
      [cleanEmail]
    );
    res.json({ notifications: result.rows });
  } catch {
    res.json({ notifications: [] });
  }
});

router.post("/notifications/read-all", async (req, res) => {
  try {
    const cleanEmail = (req.body.email || "selamawit.t@campus.edu.et").trim().toLowerCase();
    await pool.query("UPDATE notifications SET is_read = TRUE WHERE LOWER(user_email) = $1", [cleanEmail]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Failed to update notifications." });
  }
});

module.exports = router;
