const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { pool, checkDatabase } = require("./config/database");
const { notFound, errorHandler } = require("./middleware/error.middleware");

const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");
const communityRoutes = require("./routes/community.routes");
const postRoutes = require("./routes/post.routes");
const messageRoutes = require("./routes/message.routes");
const notificationRoutes = require("./routes/notification.routes");
const reportRoutes = require("./routes/report.routes");
const casesRoutes = require("./routes/cases.routes");

const app = express();
const frontendOrigin = process.env.FRONTEND_URL || "http://localhost:3000";
app.use(cors({ origin: frontendOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "Welcome to EhitNet API", status: "Server is running" });
});

app.get("/api/health", async (req, res) => {
  try {
    await checkDatabase();
    return res.json({ status:"success", message:"EhitNet API is running", database:"connected" });
  } catch (error) {
    return res.status(503).json({ status:"error", message:"Database unavailable", database:"disconnected" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/communities", communityRoutes);
app.use("/api", postRoutes);
app.use("/api", messageRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api", reportRoutes);
app.use("/api/cases", casesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
