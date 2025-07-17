import { Request, Response } from "express";
import { Post } from "../models/Post";
import { connectCassandraDB } from "../config/cassandra";
import { Reaction } from "../models/Reaction";
import Comment from "../models/Comments";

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

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (!post.commentsEnabled)
      return res
        .status(403)
        .json({ error: "Comments are disabled for this post" });

    const query = `INSERT INTO comments (post_id, user_id, comment_text) VALUES (?, ?, ?)`;
    const values = [postId, userId, comment];

    const response = await client.execute(query, values, { prepare: true });

    if (!response) {
      return res.status(400).json({ error: "Failed to add comment" });
    } else {
      return res.status(200).json({ message: "Comment added successfully" });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const addReaction = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { userId, reaction } = req.body;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (!["Support", "Like"].includes(reaction)) {
      return res.status(400).json({ error: "Invalid reaction type" });
    }
    const existingReaction = await Reaction.findOne({ userId, postId });
    if (existingReaction) {
      existingReaction.reaction = reaction;
      existingReaction.updatedAt = new Date();
      await existingReaction.save();
      return res.status(200).json({ message: "Reaction updated successfully" });
    }
    const newReaction = await Reaction.create({
      userId,
      postId,
      reaction,
      updatedAt: new Date(),
    });
    return res.status(201).json(newReaction);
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

export const getComments = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const query = `SELECT * FROM comments WHERE post_id = ?`;
    const client = await connectCassandraDB();
    const response = await client.execute(query, [postId], { prepare: true });

    if (response.rowLength === 0) {
      return res.status(404).json({ error: "No comments found for this post" });
    }

    return res.status(200).json(response.rows);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getReactions = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const reactions = await Reaction.find({ postId });
    return res.status(200).json(reactions);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const createComment = async (req: Request, res: Response) => {
  try {
    const { post_id, user_id, comment_text } = req.body;
    const reactions = await Comment.create({
      post_id: post_id,
      user_id: user_id,
      comment_text: comment_text,
    });
    return res.status(200).json(reactions);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getComment = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    let query: any = {};
    if (data.post_id) query.post_id = data.post_id;
    if (data.user_id) query.user_id = data.user_id;
    if (data._id) query._id = data._id;

    const get_comment = Comment.find(query, {
      comment_id: 1,
      edited_at: 1,
    })
      .limit(10)
      .skip(data.page || 0);
    return res.status(200).json(get_comment);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
export const updateComment = async (req: Request, res: Response) => {
  try {
    const data = req.body;

    const updateComment = Comment.findByIdAndUpdate({ _id: data._id });
    if (updateComment) {
      return res.status(200).json(updateComment);
    } else {
      return res.status(400).json(updateComment);
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
export const deleteComment = async (req: Request, res: Response) => {
  try {
    const data = req.body;

    const updateComment = Comment.findByIdAndDelete({ _id: data._id });
    if (updateComment) {
      return res.status(200).json(updateComment);
    } else {
      return res.status(400).json(updateComment);
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

//Will work on this tomorrow
export const addLike = async (req: Request, res: Response) => {
  const { user_id, post_id } = req.body;

  const insertQuery = `INSERT INTO user_likes (user_id, post_id, liked_at)
                       VALUES (?, ?, toTimestamp(now()));`;

  try {
    const client = await connectCassandraDB();
    client.execute(insertQuery, [user_id, post_id], { prepare: true });
  } catch (err) {
    console.error("Insert failed:", err);
  }

  //Guys No need to add a response on this
  //When connecting with the app it is just give a positive response
  // Ayush you implement this
  res.status(204).end();
};
export const getLikes = async (req: Request, res: Response) => {
  const { post_ids } = req.params; // array of post_id

  if (!Array.isArray(post_ids) || post_ids.length === 0) {
    return res
      .status(400)
      .json({ error: "post_ids must be a non-empty array" });
  }
  const client = await connectCassandraDB();
  try {
    const results: Record<string, number> = {};

    for (const post_id of post_ids) {
      const query = `SELECT COUNT(*) FROM user_likes WHERE post_id = ?`;
      const result = await client.execute(query, [post_id], { prepare: true });

      const count = result?.rows?.[0]["count"]?.toInt?.() ?? 0;
      results[post_id] = count;
    }

    return res.json({ likes: results });
  } catch (err) {
    console.error("Error fetching likes:", err);
    return res.status(500).json({ error: "Failed to fetch like counts" });
  }
};
export const removeLike = async (req: Request, res: Response) => {
  const { user_id, post_id } = req.body;

  const deleteQuery = `DELETE FROM user_likes WHERE user_id = ? AND post_id = ?;`;

  try {
    const client = await connectCassandraDB();
    client.execute(deleteQuery, [user_id, post_id], { prepare: true });
  } catch (err) {
    console.error("Delete failed:", err);
  }

  res.status(204).end();
};
