import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
  createCommentSchema,
  createPostSchema,
  mongoIdParamSchema,
  postAndCommentIdParamSchema,
} from "../lib/validators.js";
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getFeedPosts,
  toggleLike,
} from "../controllers/post.controller.js";

const router = express.Router();

router.use(protectRoute);

router.get("/", getFeedPosts);
router.post("/", validate(createPostSchema), createPost);
router.delete("/:id", validate(mongoIdParamSchema, "params"), deletePost);

router.post("/:id/like", validate(mongoIdParamSchema, "params"), toggleLike);

router.post(
  "/:id/comments",
  validate(mongoIdParamSchema, "params"),
  validate(createCommentSchema),
  addComment
);
router.delete(
  "/:id/comments/:commentId",
  validate(postAndCommentIdParamSchema, "params"),
  deleteComment
);

export default router;
