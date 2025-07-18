import { Schema, model, Document, Types } from "mongoose";

export type FeelingType =
  | "Happy"
  | "Sad"
  | "Angry"
  | "Disgusted"
  | "Anxious"
  | "Scared"
  | "Excited"
  | "Loved"
  | "Surprised";

export interface IFeeling extends Document {
  userId: Types.ObjectId;
  feeling: FeelingType;
  updatedAt: Date;
}

const FeelingSchema = new Schema<IFeeling>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  feeling: {
    type: String,
    enum: [
      "Happy",
      "Sad",
      "Angry",
      "Disgusted",
      "Anxious",
      "Scared",
      "Excited",
      "Loved",
      "Surprised",
    ],
    required: true,
  },
  updatedAt: { type: Date, default: Date.now },
});

export const Feeling = model<IFeeling>("Feeling", FeelingSchema);
