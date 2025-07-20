import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  userId: string;
  fullName: string;
  userName: string;
  phoneNumber: string;
  email?: string;
  password: string;
  DOB: Date;
  ageGroup: string;
  gender: string;
  profession: string;
  maritalStatus: string;
  pictureUrl?: string;
  language: string[];
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  userId: { type: String,  unique: true },
  fullName: { type: String, required: true },
  userName: { type: String,unique:true },
  phoneNumber: { type: String, required: true,unique:true },
  email: { type: String },
  password: { type: String, required: true },
  DOB: { type: Date },
  ageGroup: { type: String },
  gender: { type: String },
  profession: { type: String },
  maritalStatus: { type: String },
  pictureUrl: { type: String },
  language: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});

export const User = model<IUser>("User", UserSchema);
