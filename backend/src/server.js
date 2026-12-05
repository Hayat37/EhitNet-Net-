
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const casesRoutes = require("./routes/cases.routes");

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/cases", casesRoutes);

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
