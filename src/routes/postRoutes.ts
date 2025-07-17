import { Router } from "express";
import {
  createPost,
  sharePost,
  addComment,
  addReaction,
  addLike,
  getLikes,
  removeLike,
} from "../controllers/postController";

const router = Router();
router.post("/post", createPost);
router.post("/post/share", sharePost);
router.post("/post/:postId/comment", addComment);
router.post("/post/:postId/reaction", addReaction);
router.post("/post/likes", addLike);
router.post("/post/getLikes", getLikes);
router.post("/post/removeLike", removeLike);
export default router;
