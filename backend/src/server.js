require("dotenv").config();
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is required");
  process.exit(1);
}
const app = require("./app");
const { pool } = require("./config/database");

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`EhitNet API running on http://localhost:${PORT}`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}; shutting down gracefully`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
