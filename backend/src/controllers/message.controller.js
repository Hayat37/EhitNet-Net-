const { pool } = require("../config/database");
const { success } = require("../utils/response");

async function participant(client, conversationId, userId) {
  const result = await client.query(
    "SELECT 1 FROM conversation_participants WHERE conversation_id=$1 AND user_id=$2",
    [conversationId, userId],
  );
  return result.rowCount === 1;
}

async function listConversations(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT c.*, 
       (SELECT json_agg(json_build_object('id',u.id,'fullName',u.full_name,'role',u.role))
        FROM conversation_participants cp JOIN users u ON u.id=cp.user_id
        WHERE cp.conversation_id=c.id) AS participants,
       (SELECT COUNT(*)::INTEGER FROM messages m
        WHERE m.conversation_id=c.id AND m.is_deleted=false
        AND m.created_at > COALESCE((SELECT cp.last_read_at FROM conversation_participants cp WHERE cp.conversation_id=c.id AND cp.user_id=$1),'-infinity')) AS unread_count
       FROM conversations c
       JOIN conversation_participants mine ON mine.conversation_id=c.id AND mine.user_id=$1
       ORDER BY c.updated_at DESC`,
      [req.user.id],
    );
    return success(res, 200, "Conversations", result.rows);
  } catch (error) {
    next(error);
  }
}

async function createConversation(req, res, next) {
  try {
    if (req.user.role !== "STUDENT") return res.status(403).json({ status:"error", message:"Only students can start support conversations" });
    const { supportUserId } = req.body;
    if (!supportUserId) return res.status(400).json({ status:"error", message:"supportUserId is required" });
    const support = await pool.query("SELECT role FROM users WHERE id=$1 AND role IN ('ACADEMIC_ADMIN','SAFEGUARD_ADMIN')", [supportUserId]);
    if (!support.rowCount) return res.status(400).json({ status:"error", message:"Authorized support staff not found" });
    const existing = await pool.query(
      `SELECT c.id FROM conversations c
       JOIN conversation_participants a ON a.conversation_id=c.id AND a.user_id=$1
       JOIN conversation_participants b ON b.conversation_id=c.id AND b.user_id=$2
       WHERE c.conversation_type='STUDENT_SUPPORT' LIMIT 1`,
      [req.user.id, supportUserId],
    );
    if (existing.rowCount) return success(res, 200, "Existing conversation", { id:existing.rows[0].id });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const conversation = await client.query("INSERT INTO conversations DEFAULT VALUES RETURNING id");
      await client.query("INSERT INTO conversation_participants (conversation_id,user_id) VALUES ($1,$2),($1,$3)", [conversation.rows[0].id,req.user.id,supportUserId]);
      await client.query("COMMIT");
      return success(res, 201, "Conversation created", { id:conversation.rows[0].id });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
}

async function messages(req, res, next) {
  try {
    if (!await participant(pool, req.params.id, req.user.id)) return res.status(403).json({ status:"error", message:"Conversation access denied" });
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const result = await pool.query(
      "SELECT * FROM messages WHERE conversation_id=$1 AND is_deleted=false ORDER BY created_at LIMIT $2 OFFSET $3",
      [req.params.id,limit,offset],
    );
    return success(res, 200, "Messages", result.rows);
  } catch (error) {
    next(error);
  }
}

async function send(req, res, next) {
  try {
    if (!await participant(pool, req.params.id, req.user.id)) return res.status(403).json({ status:"error", message:"Conversation access denied" });
    const content = String(req.body.content || "").trim();
    if (!content || content.length > 2000) return res.status(400).json({ status:"error", message:"Message content must contain 1 to 2000 characters" });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        "INSERT INTO messages (conversation_id,sender_id,content,attachment_url) VALUES ($1,$2,$3,$4) RETURNING *",
        [req.params.id,req.user.id,content,req.body.attachmentUrl || null],
      );
      await client.query("UPDATE conversations SET updated_at=NOW() WHERE id=$1", [req.params.id]);
      await client.query("COMMIT");
      return success(res, 201, "Message sent", result.rows[0]);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
}

async function markRead(req, res, next) {
  try {
    const result = await pool.query(
      "UPDATE conversation_participants SET last_read_at=NOW() WHERE conversation_id=$1 AND user_id=$2 RETURNING *",
      [req.params.id,req.user.id],
    );
    if (!result.rowCount) return res.status(403).json({ status:"error", message:"Conversation access denied" });
    return success(res, 200, "Conversation marked read", null);
  } catch (error) {
    next(error);
  }
}

module.exports = { listConversations, createConversation, messages, send, markRead };
