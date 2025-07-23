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

export const getAllPosts = async (req: Request, res: Response) => {
  try {
    /*
    ALGORITHM

    */
    // Currently :: Sort by most recent (descending)
    const { page } = req.body;
    const posts = await Post.find(
      {},
      { title: 1, body: 1, commentsEnabled: 1, createdAt: 1, createdBy: 1,anonymous:1 }
    )
      .sort({ createdAt: -1 })
      .limit(10)
      .skip(page || 0);

    return res.json({ posts });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
