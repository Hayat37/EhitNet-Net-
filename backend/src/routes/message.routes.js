const express = require("express");
const auth = require("../middleware/auth.middleware");
const controller = require("../controllers/message.controller");
const router = express.Router();

router.get("/conversations", auth, controller.listConversations);
router.post("/conversations", auth, controller.createConversation);
router.get("/conversations/:id/messages", auth, controller.messages);
router.post("/conversations/:id/messages", auth, controller.send);
router.put("/conversations/:id/read", auth, controller.markRead);
module.exports = router;
