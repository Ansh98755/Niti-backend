import { Router } from "express";
import {
  createPost,
  sharePost,
  addComment,
  updateComments,
  addLike,
  getLikes,
  removeLike,
  getComments,
  deleteComment,
  updatePost,
} from "../controllers/postController";

const router = Router();
router.post("/post", createPost);
router.post("/post/share", sharePost);
router.post("/post/update/:_id", updatePost);
// router.post("/post/:postId/reaction", addReaction);
router.post("/post/:postId/comment", addComment);
router.post("/post/update", updateComments);
router.post("/post/deleteComment", deleteComment);
router.post("/post/getComments/:id", getComments);
router.post("/post/likes", addLike);
router.post("/post/getLikes", getLikes);
router.post("/post/removeLike", removeLike);
export default router;
