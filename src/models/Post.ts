import { Schema, model, Document, Types } from 'mongoose';

export interface IPost extends Document {
  title: string;
  body: string;
  topics: string[];
  hashtags: string[];
  posterId: string;
  isAdminPost: boolean;
  shareable: boolean;
  sharedFrom?: Types.ObjectId;
  commentsEnabled: boolean;
  createdAt: Date;
}

const PostSchema = new Schema<IPost>({
  title: { type: String, required: true },
  body: { type: String, required: true },
  topics: [{ type: String }],
  hashtags: [{ type: String }],
  posterId: { type: String, required: true },
  isAdminPost: { type: Boolean, default: false },
  shareable: { type: Boolean, default: false },
  sharedFrom: { type: Schema.Types.ObjectId, ref: 'Post' },
  commentsEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export const Post = model<IPost>('Post', PostSchema);