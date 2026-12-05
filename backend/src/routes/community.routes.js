const express = require("express");
const auth = require("../middleware/auth.middleware");
const requireRoles = require("../middleware/role.middleware");
const controller = require("../controllers/community.controller");

const router = express.Router();
router.get("/search", controller.search);
router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", auth, requireRoles("STUDENT","ACADEMIC_ADMIN","SAFEGUARD_ADMIN"), controller.create);
router.put("/:id", auth, controller.update);
router.delete("/:id", auth, controller.remove);
router.post("/:id/join", auth, controller.join);
router.post("/:id/leave", auth, controller.leave);
router.get("/:id/members", auth, controller.members);
router.get("/:id/membership", auth, controller.membership);
module.exports = router;
