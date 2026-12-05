const express = require("express");
const auth = require("../middleware/auth.middleware");
const controller = require("../controllers/student.controller");

const router = express.Router();
router.get("/me", auth, controller.getMe);
router.put("/me", auth, controller.updateMe);
router.get("/:id", auth, controller.getById);
module.exports = router;
