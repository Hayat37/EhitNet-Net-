const express = require("express");
const rateLimit = require("express-rate-limit");
const auth = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");
const { validateBody } = require("../middleware/validation.middleware");

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

router.post("/register", authLimiter, validateBody(["fullName", "email", "password"]), auth.register);
router.post("/login", authLimiter, validateBody(["email", "password"]), auth.login);
router.get("/me", authMiddleware, auth.me);
router.post("/logout", authMiddleware, auth.logout);

module.exports = router;
