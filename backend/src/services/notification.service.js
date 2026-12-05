const { pool } = require("../config/database");

async function createNotification({ userId, title, message, notificationType, relatedEntityType = null, relatedEntityId = null }) {
  const result = await pool.query(
    `INSERT INTO notifications (user_id,title,message,notification_type,related_entity_type,related_entity_id)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [userId,title,message,notificationType,relatedEntityType,relatedEntityId],
  );
  return result.rows[0];
}

module.exports = { createNotification };
