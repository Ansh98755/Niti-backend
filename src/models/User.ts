import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
    userId: string;
    userFullName: string;
    userName: string;
    phoneNumber: string;
    email: string;
    password: string;
    DOB: Date;
    ageGroup: string;
    gender: string;
    profession: string;
    maritalStatus: string;
    pictureUrl?: string;
    language: string[];
}

const UserSchema = new Schema<IUser>({
    userId: { type: String, required: true, unique: true },
    userFullName: { type: String, required: true },
    userName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    DOB: { type: Date, required: true },
    ageGroup: { type: String, required: true },
    gender: { type: String, required: true },
    profession: { type: String, required: true },
    maritalStatus: { type: String, required: true },
    pictureUrl: { type: String },
    language: { type: [String], default: [] }
});

export const User = model<IUser>("User", UserSchema);