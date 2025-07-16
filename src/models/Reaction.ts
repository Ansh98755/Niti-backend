import { Schema, model, Document, Types } from "mongoose";

export type ReactionType =
  | "Support"
  | "Like";

export interface IReaction extends Document {
  userId: Types.ObjectId;
  postId: Types.ObjectId;
  reaction: ReactionType;
  updatedAt: Date;
}

const ReactionSchema = new Schema<IReaction>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  reaction: { type: String, enum: ["Support", "Love"], required: true },
  updatedAt: { type: Date, default: Date.now }
});

ReactionSchema.index({ userId: 1, postId: 1 }, { unique: true });

export const Reaction = model<IReaction>("Reaction", ReactionSchema);