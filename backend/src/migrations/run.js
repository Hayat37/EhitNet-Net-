const fs = require("fs");
const path = require("path");
const { pool } = require("../config/database");

async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const directory = __dirname;
    const files = fs.readdirSync(directory)
      .filter((filename) => /^\d+_.+\.sql$/.test(filename))
      .sort();

    for (const filename of files) {
      await client.query("BEGIN");
      try {
        const applied = await client.query(
          "SELECT 1 FROM schema_migrations WHERE filename = $1",
          [filename],
        );
        if (applied.rowCount === 0) {
          const sql = fs.readFileSync(path.join(directory, filename), "utf8");
          await client.query(sql);
          await client.query(
            "INSERT INTO schema_migrations (filename) VALUES ($1)",
            [filename],
          );
          console.log(`Applied migration: ${filename}`);
        } else {
          console.log(`Skipped migration: ${filename}`);
        }
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
    console.log("Migrations completed successfully.");
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().catch((error) => {
  console.error("Migration failed:", error);
  process.exitCode = 1;
});
