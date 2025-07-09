import { Request, Response } from "express";
import { Post } from "../models/Post";
import { connectCassandraDB } from "../config/cassandraConfig";

// Create a new post
export const createPost = async (req: Request, res: Response) => {
  try {
    const {
      title,
      body,
      topics,
      hashtags,
      posterId,
      isAdminPost,
      commentsEnabled,
    } = req.body;
    const shareable = !!isAdminPost; // Only admin posts are shareable
    const post = await Post.create({
      title,
      body,
      topics,
      hashtags,
      posterId,
      isAdminPost,
      shareable,
      commentsEnabled,
    });
    return res.status(201).json(post);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

// Share a post (creates a new post referencing the original)
export const sharePost = async (req: Request, res: Response) => {
  try {
    const { postId, posterId } = req.body;
    const original = await Post.findById(postId);
    if (!original)
      return res.status(404).json({ error: "Original post not found" });
    if (!original.shareable)
      return res.status(403).json({ error: "Post is not shareable" });

    const shared = await Post.create({
      title: original.title,
      body: original.body,
      topics: original.topics,
      hashtags: original.hashtags,
      posterId,
      isAdminPost: false,
      shareable: false,
      sharedFrom: original._id,
      commentsEnabled: true,
    });
    return res.status(201).json(shared);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const addComment = async (req: Request, res: Response) => {
  try {
    const client = await connectCassandraDB();
    const { postId } = req.params;
    const { userId, comment } = req.body;
    console.log(postId);

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (!post.commentsEnabled)
      return res
        .status(403)
        .json({ error: "Comments are disabled for this post" });

    // post.comments.push({ userId, comment, createdAt: new Date() });
    // await post.save();

    const query = `INSERT INTO comments (post_id, user_id, comment_text) VALUES (?, ?, ?)`;
    const values = [postId, userId, comment];
    const response = await client.execute(query, values, { prepare: true });

    if (!response) {
      return res.status(400).json({ error: "Failed to add comment" });
    } else {
      return res.status(200).json(post.comments);
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const addReaction = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { userId, type } = req.body; // e.g. 'like', 'love', etc.
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });

    // Check if the user has already reacted
    const existingReaction = post.reactions.find((r) => r.userId === userId);
    if (existingReaction) {
      existingReaction.type = type; // Update reaction type
    } else {
      post.reactions.push({ userId, type });
    }

    await post.save();
    return res.status(200).json(post.reactions);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getPost = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    return res.status(200).json(post);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
