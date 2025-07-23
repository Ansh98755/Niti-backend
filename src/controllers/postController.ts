import { Request, Response } from "express";
import { Post } from "../models/Post";
import { connectCassandraDB } from "../config/cassandra";
import { Reaction } from "../models/Reaction";

import { v4 as uuidv4 } from "uuid";
interface AuthenticatedRequest extends Request {
  userId?: string;
}
function generatePostID(userId: string): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are 0-based
  const year = now.getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000); // random 4-digit number

  return `${day}${month}${year}-${userId}-${randomDigits}`;
}
export const createPost = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const createdBy = req.userId;
    const { title, body, isAdminPost, commentsEnabled, userName, anonymous } =
      req.body;
    let posterId;
    if (createdBy) {
      posterId = generatePostID(createdBy?.toString());
    }

    const post = await Post.create({
      title,
      body,
      posterId,
      isAdminPost,
      createdBy,
      commentsEnabled,
      userName,
      anonymous,
    });
    if (!post) {
      return res.status(400).json({
        apiSuccess: 0,
        resSuccess: 0,
        data: post,
        message: "Some error occur please try again",
      });
    }
    return res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      message: "Post Successful",
    });
  } catch (err: any) {
    return res.status(400).json({
      apiSuccess: 0,
      resSuccess: 0,
      error: err.message,
      message: "An error occurred. Please try again.",
    });
  }
};
export const updatePost = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const createdBy = req.userId;
    const { _id } = req.params;
    const { title, body, commentsEnabled } = req.body;
    const query: any = {};
    if (title) query.title = title;
    if (body) query.body = body;
    if (commentsEnabled) query.commentsEnabled = commentsEnabled;

    const post = await Post.findOneAndUpdate({ _id, createdBy }, query, {
      new: true,
    });

    if (!post) {
      return res.status(400).json({
        apiSuccess: 0,
        resSuccess: 0,
        data: post,
        message: "Some error occur please try again",
      });
    }
    return res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      message: "Post updated  Successful",
    });
  } catch (err: any) {
    return res.status(400).json({
      apiSuccess: 0,
      resSuccess: 0,
      error: err.message,
      message: "An error occurred. Please try again.",
    });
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
export const addComment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const client = await connectCassandraDB();
    const { postId } = req.params;
    const userId = req.userId;
    const { comment, user_name } = req.body;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (!post.commentsEnabled)
      return res
        .status(403)
        .json({ error: "Comments are disabled for this post" });

    const commentId = uuidv4();

    const query = `
      INSERT INTO nexus_admin_erp.post_comments (
        post_id, comment_id, user_id, comment_text, user_name,commented_at
      )
      VALUES (?, ?, ?, ?, ?,toTimestamp(now()))
    `;

    const values = [postId, commentId, userId, comment, user_name];

    const response = await client.execute(query, values, { prepare: true });

    if (!response) {
      return res.status(400).json({ error: "Failed to add comment" });
    } else {
      return res
        .status(200)
        .json({ message: "Comment added successfully", commentId });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
export const getComments = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { pageState, limit } = req.query;

    const fetchLimit = parseInt(limit as string) || 10;

    const query = `SELECT * FROM post_comments WHERE post_id = ?`;
    const client = await connectCassandraDB();

    const response = await client.execute(query, [id], {
      prepare: true,
      fetchSize: fetchLimit,
      pageState: (pageState as string) || undefined,
    });

    return res.status(200).json({
      comments: response.rows,
      nextPageState: response.pageState || null, // send this in the next request
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const updateComments = async (req: Request, res: Response) => {
  try {
    const { post_id, new_comment, comment_id } = req.body;

    if (!post_id || !new_comment) {
      return res.status(400).json({
        error: "Missing required fields: post_id, user_id, new_comment",
      });
    }

    const client = await connectCassandraDB();

    const query = `UPDATE post_comments SET comment_text = ? WHERE post_id = ? AND comment_id=?`;

    await client.execute(query, [new_comment, post_id, comment_id], {
      prepare: true,
    });

    return res.status(200).json({ message: "Comment updated successfully" });
  } catch (error: any) {
    console.error("Error updating comment:", error);
    return res.status(500).json({ error: "Failed to update comment" });
  }
};
export const deleteComment = async (req: Request, res: Response) => {
  try {
    const { post_id, comment_id } = req.body;

    if (!post_id || !comment_id) {
      return res
        .status(400)
        .json({ error: "Missing required fields: post_id, comment_id" });
    }

    const client = await connectCassandraDB();

    const query = `DELETE FROM post_comments WHERE post_id = ? AND comment_id = ?`;

    await client.execute(query, [post_id, comment_id], { prepare: true });

    return res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting comment:", error);
    return res.status(500).json({ error: "Failed to delete comment" });
  }
};

// export const addReaction = async (req: Request, res: Response) => {
//   try {
//     const { postId } = req.params;
//     const { userId, reaction } = req.body;
//     const post = await Post.findById(postId);
//     if (!post) return res.status(404).json({ error: "Post not found" });
//     if (!["Support", "Like"].includes(reaction)) {
//       return res.status(400).json({ error: "Invalid reaction type" });
//     }
//     const existingReaction = await Reaction.findOne({ userId, postId });
//     if (existingReaction) {
//       existingReaction.reaction = reaction;
//       existingReaction.updatedAt = new Date();
//       await existingReaction.save();
//       return res.status(200).json({ message: "Reaction updated successfully" });
//     }
//     const newReaction = await Reaction.create({
//       userId,
//       postId,
//       reaction,
//       updatedAt: new Date(),
//     });
//     return res.status(201).json(newReaction);
//   } catch (err: any) {
//     return res.status(400).json({ error: err.message });
//   }
// };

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

// export const getReactions = async (req: Request, res: Response) => {
//   try {
//     const { postId } = req.params;
//     const reactions = await Reaction.find({ postId });
//     return res.status(200).json(reactions);
//   } catch (err: any) {
//     return res.status(400).json({ error: err.message });
//   }
// };

// export const createComment = async (req: Request, res: Response) => {
//   try {
//     const { post_id, user_id, comment_text } = req.body;
//     const reactions = await Comment.create({
//       post_id: post_id,
//       user_id: user_id,
//       comment_text: comment_text,
//     });
//     return res.status(200).json(reactions);
//   } catch (err: any) {
//     return res.status(400).json({ error: err.message });
//   }
// };

// export const getComment = async (req: Request, res: Response) => {
//   try {
//     const data = req.body;
//     let query: any = {};
//     if (data.post_id) query.post_id = data.post_id;
//     if (data.user_id) query.user_id = data.user_id;
//     if (data._id) query._id = data._id;

//     const get_comment = Comment.find(query, {
//       comment_id: 1,
//       edited_at: 1,
//     })
//       .limit(10)
//       .skip(data.page || 0);
//     return res.status(200).json(get_comment);
//   } catch (err: any) {
//     return res.status(400).json({ error: err.message });
//   }
// };
// export const updateComment = async (req: Request, res: Response) => {
//   try {
//     const data = req.body;

//     const updateComment = Comment.findByIdAndUpdate({ _id: data._id });
//     if (updateComment) {
//       return res.status(200).json(updateComment);
//     } else {
//       return res.status(400).json(updateComment);
//     }
//   } catch (err: any) {
//     return res.status(500).json({ error: err.message });
//   }
// };
// export const deleteComment = async (req: Request, res: Response) => {
//   try {
//     const data = req.body;

//     const updateComment = Comment.findByIdAndDelete({ _id: data._id });
//     if (updateComment) {
//       return res.status(200).json(updateComment);
//     } else {
//       return res.status(400).json(updateComment);
//     }
//   } catch (err: any) {
//     return res.status(500).json({ error: err.message });
//   }
// };

//Will work on this tomorrow
export const addLike = async (req: AuthenticatedRequest, res: Response) => {
  const { post_id } = req.body;
  const user_id = req.userId;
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
export const getLikes = async (req: AuthenticatedRequest, res: Response) => {
  const client = await connectCassandraDB();
  const { id } = req.body;
  const user_id = req.userId;
  if (!Array.isArray(id) || id.length === 0 || !user_id) {
    return res.status(400).json({ error: "post_ids or user_id are not found" });
  }

  try {
    const results: Record<string, { count: number; liked_by_user: boolean }> =
      {};

    for (const post_id of id) {
      // 1. Count likes for this post
      const countQuery = `SELECT COUNT(*) FROM user_likes WHERE post_id = ?`;
      const countResult = await client.execute(countQuery, [post_id], {
        prepare: true,
      });
      const count = countResult?.rows?.[0]["count"]?.toInt?.() ?? 0;

      // 2. Check if user liked this post
      const likeCheckQuery = `SELECT user_id FROM user_likes WHERE post_id = ? AND user_id = ? LIMIT 1`;
      const likeCheckResult = await client.execute(
        likeCheckQuery,
        [post_id, user_id],
        { prepare: true }
      );

      const liked_by_user = likeCheckResult?.rowLength > 0;

      results[post_id] = {
        count,
        liked_by_user,
      };
    }

    return res.json({ likes: results });
  } catch (err) {
    console.error("Error fetching likes:", err);
    return res.status(500).json({ error: "Failed to fetch like data" });
  }
};

export const removeLike = async (req: AuthenticatedRequest, res: Response) => {
  const { post_id } = req.body;
  const user_id = req.userId;

  const deleteQuery = `DELETE FROM user_likes WHERE user_id = ? AND post_id = ?;`;

  try {
    const client = await connectCassandraDB();
    client.execute(deleteQuery, [user_id, post_id], { prepare: true });
  } catch (err) {
    console.error("Delete failed:", err);
  }

  res.status(204).end();
};
