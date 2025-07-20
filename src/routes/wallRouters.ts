import { Router } from "express";
import { getWall, getAllPosts } from "../controllers/wallController";

const router = Router();
router.post("/getWall", getWall);
router.post("/getAllPosts", getAllPosts);

export default router;
