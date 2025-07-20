import { Schema, model, Document } from "mongoose";

export interface ITherapist extends Document {
  username: string;
  fullname: string;
  password: string;
  name: string;
  gender: string;
  pictureUrl: string;
  experience: number;
  expertise: string[];
  languages: string[];
  qualifications: string[];
  charge: number;
  companyCut: number;
  availability: Map<string, string[]>;
  joinedAt: Date;
  phoneNumber: String;
}

const TherapistSchema = new Schema({
  fullname: { type: String, required: true },
  password: { type: String, required: true },
  gender: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  pictureUrl: { type: String },
  meetLink: { type: String, required: true },
  experience: { type: Number, required: true },
  expertise: [{ type: String, required: true }],
  languages: [{ type: String, required: true }],
  qualifications: [{ type: String, required: true }],
  charge: { type: Number, required: true },
  companyCut: { type: Number, required: true },
  availability: { type: Map, of: [String], required: true },
  joinedAt: { type: Date, default: Date.now },
  priority: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
  message: { type: String },
});

export const Therapist = model<ITherapist>("Therapist", TherapistSchema);
