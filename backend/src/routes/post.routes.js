const express = require("express");
const auth = require("../middleware/auth.middleware");
const controller = require("../controllers/post.controller");
const comment = require("../controllers/comment.controller");

const router = express.Router();
router.get("/communities/:id/posts", controller.list);
router.post("/communities/:id/posts", auth, controller.create);
router.get("/posts/:id", controller.getById);
router.put("/posts/:id", auth, controller.update);
router.delete("/posts/:id", auth, controller.remove);
router.post("/posts/:id/like", auth, controller.like);
router.delete("/posts/:id/like", auth, controller.unlike);
router.get("/posts/:id/comments", comment.list);
router.post("/posts/:id/comments", auth, comment.create);
router.put("/comments/:id", auth, comment.update);
router.delete("/comments/:id", auth, comment.remove);
module.exports = router;
