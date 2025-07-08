import { Schema, model, Document, Types } from 'mongoose';

export interface IComment {
  userId: string;
  comment: string;
  createdAt: Date;
}

export interface IReaction {
  userId: string;
  type: string; // e.g. 'like', 'love', etc.
}

export interface IPost extends Document {
  title: string;
  body: string;
  topics: string[];
  hashtags: string[];
  posterId: string;
  isAdminPost: boolean;
  shareable: boolean;
  sharedFrom?: Types.ObjectId;
  reactions: IReaction[];
  comments: IComment[];
  commentsEnabled: boolean;
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>({
  userId: { type: String, required: true },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const ReactionSchema = new Schema<IReaction>({
  userId: { type: String, required: true },
  type: { type: String, required: true }
}, { _id: false });

const PostSchema = new Schema<IPost>({
  title: { type: String, required: true },
  body: { type: String, required: true },
  topics: [{ type: String }],
  hashtags: [{ type: String }],
  posterId: { type: String, required: true },
  isAdminPost: { type: Boolean, default: false },
  shareable: { type: Boolean, default: false },
  sharedFrom: { type: Schema.Types.ObjectId, ref: 'Post' },
  reactions: [ReactionSchema],
  comments: [CommentSchema],
  commentsEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export const Post = model<IPost>('Post', PostSchema);