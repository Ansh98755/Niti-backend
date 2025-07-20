import { Schema, model, Document, Types } from "mongoose";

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
  createdBy: String;
  anonymous: String;
  userName: String;
}

const PostSchema = new Schema<IPost>({
  title: { type: String, required: true },
  body: { type: String, required: true },
  userName: { type: String, require: true },
  posterId: { type: String, required: true },
  topics: [{ type: String, sparse: true }],
  hashtags: [{ type: String, sparse: true }],
  isAdminPost: { type: Boolean, default: false },
  shareable: { type: Boolean, default: true },
  sharedFrom: { type: Schema.Types.ObjectId, ref: "Post", sparse: true },
  commentsEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: String, require: true },
  anonymous: { type: Boolean, default: false },
});

export const Post = model<IPost>("Post", PostSchema);
