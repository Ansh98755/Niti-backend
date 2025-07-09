import { Request, Response } from "express";
import { Post } from "../models/Post";

export const getWall = async (req: Request, res: Response) => {
  try {
    /*

    ALGORITHM

    */
    // Currently :: Sort by most recent (descending)
    const posts = await Post.find({}, "_id").sort({ createdAt: -1 });
    const postIds = posts.map((p) => p._id);
    return res.json({ postIds });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};