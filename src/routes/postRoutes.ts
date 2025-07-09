import { Router } from "express";
import { createPost, sharePost, addComment, addReaction } from "../controllers/postController";

const router = Router();
router.post("/post", createPost);
router.post("/post/share", sharePost);
router.post("/post/:postId/comment", addComment);
router.post("/post/:postId/reaction", addReaction);
export default router;