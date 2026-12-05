
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const path = require("path");
const casesRoutes = require("./routes/cases.routes");
const authRoutes = require("./routes/auth.routes");
const member4Routes = require("./routes/member4.routes");
const member1Routes = require("./routes/member1.routes");

// Middleware
app.use(cors());
app.use(express.json({ limit: "8mb" }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api/cases", casesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/sisterlink", member4Routes);
app.use("/api/community", member1Routes);

app.get("/api/psychological-support/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "psychological-support",
    mode: "demo"
  });
});

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to EhitNet API!",
    status: "Server is running"
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`EhitNet API running on http://localhost:${PORT}`);
});
