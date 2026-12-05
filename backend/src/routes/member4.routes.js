const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// ==================== SISTERLINK MENTORSHIP ====================

// GET /api/sisterlink/mentors?department=&q=&includePending=
router.get("/mentors", async (req, res) => {
  try {
    const { department, q, includePending } = req.query;
    const conditions = [];
    const params = [];

    if (includePending !== "true") {
      conditions.push("is_verified = TRUE");
    }
    if (department && department !== "ALL") {
      params.push(department);
      conditions.push(`department = $${params.length}`);
    }
    if (q && q.trim()) {
      params.push(`%${q.trim()}%`);
      conditions.push(
        `(full_name ILIKE $${params.length} OR focus_areas ILIKE $${params.length} OR bio ILIKE $${params.length} OR department ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await pool.query(
      `SELECT * FROM mentors ${whereClause} ORDER BY is_verified DESC, rating_avg DESC, id ASC`,
      params
    );
    res.json({ mentors: result.rows });
  } catch (err) {
    console.error("GET mentors error:", err);
    res.status(500).json({ error: "Failed to load SisterLink mentors." });
  }
});

// POST /api/sisterlink/mentors/register
router.post("/mentors/register", async (req, res) => {
  try {
    const { fullName, email, department, yearOfStudy, gpaBand, focusAreas, bio, languages } = req.body;
    if (!fullName || !email || !department || !yearOfStudy || !focusAreas || !bio) {
      return res.status(400).json({ error: "All mentor profile fields are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const result = await pool.query(
      `INSERT INTO mentors (full_name, email, department, year_of_study, gpa_band, focus_areas, bio, languages, is_verified, verification_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE, 'PENDING')
       ON CONFLICT (email) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         department = EXCLUDED.department,
         year_of_study = EXCLUDED.year_of_study,
         gpa_band = EXCLUDED.gpa_band,
         focus_areas = EXCLUDED.focus_areas,
         bio = EXCLUDED.bio,
         languages = EXCLUDED.languages
       RETURNING *`,
      [
        fullName.trim(),
        cleanEmail,
        department,
        yearOfStudy,
        gpaBand || "Good Standing",
        focusAreas.trim(),
        bio.trim(),
        languages || "Amharic, English",
      ]
    );

    await pool.query(
      "INSERT INTO audit_logs (actor_name, actor_role, action) VALUES ($1, $2, $3)",
      [fullName.trim(), "STUDENT", `Submitted SisterLink senior mentor application (${department})`]
    );

    res.status(201).json({ mentor: result.rows[0] });
  } catch (err) {
    console.error("Register mentor error:", err);
    res.status(500).json({ error: "Failed to submit mentor profile." });
  }
});

// PATCH /api/sisterlink/mentors/:id/verify (Admin approval workflow - A10)
router.patch("/mentors/:id/verify", async (req, res) => {
  try {
    const { id } = req.params;
    const { approve, actorName } = req.body;
    const isVerified = Boolean(approve);
    const status = isVerified ? "VERIFIED" : "REJECTED";

    const result = await pool.query(
      `UPDATE mentors SET is_verified = $1, verification_status = $2 WHERE id = $3 RETURNING *`,
      [isVerified, status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Mentor not found." });
    }

    await pool.query(
      "INSERT INTO audit_logs (actor_name, actor_role, action) VALUES ($1, $2, $3)",
      [actorName || "Admin", "ACADEMIC_ADMIN", `${status} SisterLink mentor: ${result.rows[0].full_name}`]
    );

    res.json({ mentor: result.rows[0] });
  } catch (err) {
    console.error("Verify mentor error:", err);
    res.status(500).json({ error: "Failed to update mentor verification." });
  }
});

// GET /api/sisterlink/requests?email=
router.get("/requests", async (req, res) => {
  try {
    const { email } = req.query;
    const cleanEmail = (email || "").trim().toLowerCase();
    const result = await pool.query(
      `SELECT r.*, m.full_name AS mentor_name, m.email AS mentor_email, m.department AS mentor_department, m.year_of_study AS mentor_year
       FROM mentorship_requests r
       JOIN mentors m ON m.id = r.mentor_id
       WHERE ($1 = '' OR LOWER(r.mentee_email) = $1 OR LOWER(m.email) = $1)
       ORDER BY r.created_at DESC`,
      [cleanEmail]
    );
    res.json({ requests: result.rows });
  } catch (err) {
    console.error("GET mentorship requests error:", err);
    res.status(500).json({ error: "Failed to load mentorship requests." });
  }
});

// POST /api/sisterlink/requests
router.post("/requests", async (req, res) => {
  try {
    const { mentorId, menteeName, menteeEmail, menteeDepartment, menteeYear, goalTopic, message } = req.body;
    if (!mentorId || !menteeName || !menteeEmail || !goalTopic || !message) {
      return res.status(400).json({ error: "Mentor, topic, and introduction message are required." });
    }

    const result = await pool.query(
      `INSERT INTO mentorship_requests (mentor_id, mentee_name, mentee_email, mentee_department, mentee_year, goal_topic, message, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING')
       RETURNING *`,
      [
        mentorId,
        menteeName.trim(),
        menteeEmail.trim().toLowerCase(),
        menteeDepartment || "Information Systems",
        menteeYear || "Year 1",
        goalTopic.trim(),
        message.trim(),
      ]
    );
    res.status(201).json({ request: result.rows[0] });
  } catch (err) {
    console.error("POST mentorship request error:", err);
    res.status(500).json({ error: "Failed to send mentorship request." });
  }
});

// PATCH /api/sisterlink/requests/:id/status (Accept / Decline mentorship)
router.patch("/requests/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["ACCEPTED", "DECLINED", "COMPLETED"].includes(status)) {
      return res.status(400).json({ error: "Invalid mentorship status." });
    }
    const result = await pool.query(
      "UPDATE mentorship_requests SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Request not found." });
    res.json({ request: result.rows[0] });
  } catch (err) {
    console.error("PATCH mentorship status error:", err);
    res.status(500).json({ error: "Failed to update mentorship request." });
  }
});

// GET & POST /api/sisterlink/requests/:id/messages (Private mentor-student chat)
router.get("/requests/:id/messages", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM mentor_messages WHERE request_id = $1 ORDER BY created_at ASC",
      [req.params.id]
    );
    res.json({ messages: result.rows });
  } catch (err) {
    console.error("GET mentor messages error:", err);
    res.status(500).json({ error: "Failed to load mentorship chat." });
  }
});

router.post("/requests/:id/messages", async (req, res) => {
  try {
    const { senderName, senderRole, body } = req.body;
    if (!body || !body.trim()) {
      return res.status(400).json({ error: "Message text is required." });
    }
    const result = await pool.query(
      `INSERT INTO mentor_messages (request_id, sender_name, sender_role, body)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.params.id, senderName || "Student", senderRole || "MENTEE", body.trim()]
    );
    res.status(201).json({ message: result.rows[0] });
  } catch (err) {
    console.error("POST mentor message error:", err);
    res.status(500).json({ error: "Failed to send message." });
  }
});

// POST /api/sisterlink/requests/:id/feedback (Mentor feedback & rating)
router.post("/requests/:id/feedback", async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const numRating = Math.max(1, Math.min(5, Number(rating) || 5));
    const reqRes = await pool.query(
      `UPDATE mentorship_requests SET feedback_rating = $1, feedback_comment = $2 WHERE id = $3 RETURNING *`,
      [numRating, comment || "", req.params.id]
    );
    if (reqRes.rows.length === 0) return res.status(404).json({ error: "Request not found." });

    const mentorId = reqRes.rows[0].mentor_id;
    await pool.query(
      `UPDATE mentors
       SET rating_avg = ROUND(((rating_avg * rating_count) + $1) / (rating_count + 1), 1),
           rating_count = rating_count + 1
       WHERE id = $2`,
      [numRating, mentorId]
    );
    res.json({ request: reqRes.rows[0] });
  } catch (err) {
    console.error("POST mentor feedback error:", err);
    res.status(500).json({ error: "Failed to submit mentor feedback." });
  }
});

// ==================== FRESHMAN HUB RESOURCES ====================

// GET /api/sisterlink/resources?category=
router.get("/resources", async (req, res) => {
  try {
    const { category } = req.query;
    const result =
      category && category !== "ALL"
        ? await pool.query("SELECT * FROM freshman_resources WHERE category = $1 ORDER BY id ASC", [category])
        : await pool.query("SELECT * FROM freshman_resources ORDER BY id ASC");
    res.json({ resources: result.rows });
  } catch (err) {
    console.error("GET freshman resources error:", err);
    res.status(500).json({ error: "Failed to load Freshman Hub guides." });
  }
});

// POST /api/sisterlink/resources (Admin University Info Management - A11)
router.post("/resources", async (req, res) => {
  try {
    const { category, title, summary, details, badge } = req.body;
    if (!category || !title || !summary || !details) {
      return res.status(400).json({ error: "Category, title, summary, and details are required." });
    }
    const result = await pool.query(
      `INSERT INTO freshman_resources (category, title, summary, details, badge)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [category, title.trim(), summary.trim(), details.trim(), badge || "Updated Guide"]
    );
    res.status(201).json({ resource: result.rows[0] });
  } catch (err) {
    console.error("POST freshman resource error:", err);
    res.status(500).json({ error: "Failed to publish university resource." });
  }
});

module.exports = router;
