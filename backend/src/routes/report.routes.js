const express = require("express");
const auth = require("../middleware/auth.middleware");
const requireRoles = require("../middleware/role.middleware");
const controller = require("../controllers/report.controller");
const router = express.Router();

router.post("/", auth, controller.create);
router.get("/admin/reports", auth, requireRoles("ACADEMIC_ADMIN","SAFEGUARD_ADMIN"), controller.listAdmin);
router.get("/admin/reports/:id", auth, requireRoles("ACADEMIC_ADMIN","SAFEGUARD_ADMIN"), controller.getAdmin);
router.patch("/admin/reports/:id", auth, requireRoles("ACADEMIC_ADMIN","SAFEGUARD_ADMIN"), controller.updateAdmin);
router.post("/admin/moderation-actions", auth, requireRoles("ACADEMIC_ADMIN","SAFEGUARD_ADMIN"), controller.moderationAction);
module.exports = router;
