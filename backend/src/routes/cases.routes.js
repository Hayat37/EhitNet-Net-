const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// Demo-only role check.
// This header is NOT secure authentication.
// Replace it with verified JWT/session authentication before deployment.
function requireDemoRole(...allowedRoles) {
  return (req, res, next) => {
    const role = req.headers["x-demo-role"];

    if (!allowedRoles.includes(role)) {
      return res.status(403).json({ message: "Access denied" });
    }

    next();
  };
}

const validTracks = ["ACADEMIC", "SAFEGUARDING"];
const validStatuses = ["SUBMITTED", "IN_REVIEW", "ESCALATED", "RESOLVED"];

// 1. Submit a case (demo endpoint)
router.post("/", requireDemoRole("STUDENT"), async (req, res) => {
  try {
    const {
      student_id,
      track,
      category,
      course_or_subject,
      accused_staff,
      description,
      is_anonymous
    } = req.body;

    if (!student_id || !validTracks.includes(track) ||
        !category || !description) {
      return res.status(400).json({ message: "Missing or invalid required fields" });
    }

    const student = await pool.query(
      "SELECT id FROM users WHERE id = $1 AND role = 'STUDENT'",
      [student_id]
    );

    if (student.rowCount === 0) {
      return res.status(400).json({ message: "Invalid student account" });
    }

    const trackingCode = "EHT-" + Date.now().toString().slice(-10);

    const result = await pool.query(
      `INSERT INTO cases
       (tracking_code, track, category, course_or_subject, accused_staff,
        description, is_anonymous, student_id, sla_deadline)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW() + INTERVAL '7 days')
       RETURNING id, tracking_code, track, category, status, created_at, sla_deadline`,
      [
        trackingCode,
        track,
        category,
        course_or_subject || null,
        accused_staff || null,
        description,
        Boolean(is_anonymous),
        is_anonymous ? null : student_id
      ]
    );

    res.status(201).json({
      message: "Case submitted successfully",
      case: result.rows[0]
    });
  } catch (error) {
    console.error("Case submission error:", error);
    res.status(500).json({ message: "Could not submit case" });
  }
});

// 2. Track a case.
// Only returns minimal information, never the report description or identities.
router.get("/track/:code", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT status, created_at
       FROM cases
       WHERE tracking_code = $1`,
      [req.params.code]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Case not found" });
    }

    res.json({
      message: "Case status retrieved",
      status: result.rows[0].status,
      submitted_at: result.rows[0].created_at
    });
  } catch (error) {
    console.error("Case tracking error:", error);
    res.status(500).json({ message: "Could not retrieve case status" });
  }
});

// 3. Get cases belonging to a student (demo endpoint)
router.get("/my/:studentId", requireDemoRole("STUDENT"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, tracking_code, track, category, status, created_at
       FROM cases
       WHERE student_id = $1
       ORDER BY created_at DESC`,
      [req.params.studentId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Student cases error:", error);
    res.status(500).json({ message: "Could not retrieve your cases" });
  }
});

// 4. Admin case list.
// Academic admins see academic cases; safeguarding officers see safeguarding cases.
router.get(
  "/admin/list",
  requireDemoRole("ACADEMIC_ADMIN", "SAFEGUARDING_OFFICER"),
  async (req, res) => {
    try {
      const role = req.headers["x-demo-role"];
      const track = role === "ACADEMIC_ADMIN" ? "ACADEMIC" : "SAFEGUARDING";

      const result = await pool.query(
        `SELECT id, tracking_code, track, category, description,
                course_or_subject, accused_staff, is_anonymous,
                status, sla_deadline, created_at
         FROM cases
         WHERE track = $1
         ORDER BY created_at DESC`,
        [track]
      );

      res.json(result.rows);
    } catch (error) {
      console.error("Admin case list error:", error);
      res.status(500).json({ message: "Could not retrieve cases" });
    }
  }
);

// 5. Update case status and record an audit entry.
router.patch(
  "/admin/:id",
  requireDemoRole("ACADEMIC_ADMIN", "SAFEGUARDING_OFFICER"),
  async (req, res) => {
    const client = await pool.connect();

    try {
      const role = req.headers["x-demo-role"];
      const track = role === "ACADEMIC_ADMIN" ? "ACADEMIC" : "SAFEGUARDING";
      const { status } = req.body;

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid case status" });
      }

      await client.query("BEGIN");

      const updated = await client.query(
        `UPDATE cases
         SET status = $1
         WHERE id = $2 AND track = $3
         RETURNING id, tracking_code, status`,
        [status, req.params.id, track]
      );

      if (updated.rowCount === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ message: "Case not found in your department" });
      }

      await client.query(
        `INSERT INTO audit_logs (actor_name, actor_role, action, case_code)
         VALUES ($1, $2, $3, $4)`,
        [
          "Demo Administrator",
          role,
          "Changed case status to " + status,
          updated.rows[0].tracking_code
        ]
      );

      await client.query("COMMIT");

      res.json({
        message: "Case status updated",
        case: updated.rows[0]
      });
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Case update error:", error);
      res.status(500).json({ message: "Could not update case" });
    } finally {
      client.release();
    }
  }
);

// 6. Department-specific overview.
router.get(
  "/admin/overview",
  requireDemoRole("ACADEMIC_ADMIN", "SAFEGUARDING_OFFICER"),
  async (req, res) => {
    try {
      const role = req.headers["x-demo-role"];
      const track = role === "ACADEMIC_ADMIN" ? "ACADEMIC" : "SAFEGUARDING";

      const result = await pool.query(
        `SELECT
           COUNT(*)::int AS total_cases,
           COUNT(*) FILTER (WHERE status = 'SUBMITTED')::int AS submitted,
           COUNT(*) FILTER (WHERE status = 'IN_REVIEW')::int AS in_review,
           COUNT(*) FILTER (WHERE status = 'ESCALATED')::int AS escalated,
           COUNT(*) FILTER (WHERE status = 'RESOLVED')::int AS resolved
         FROM cases
         WHERE track = $1`,
        [track]
      );

      res.json({
        department: track,
        overview: result.rows[0]
      });
    } catch (error) {
      console.error("Overview error:", error);
      res.status(500).json({ message: "Could not retrieve overview" });
    }
  }
);

module.exports = router;
