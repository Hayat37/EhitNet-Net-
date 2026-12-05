const express = require("express");
const auth = require("../middleware/auth.middleware");
const controller = require("../controllers/notification.controller");
const router = express.Router();

router.get("/", auth, controller.list);
router.get("/unread-count", auth, controller.unreadCount);
router.patch("/:id/read", auth, controller.markRead);
router.patch("/read-all", auth, controller.markAllRead);
module.exports = router;
