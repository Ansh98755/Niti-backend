import { Schema, model, Document } from "mongoose";

export interface IOtp extends Document {
  phoneNumber: string;
  otp: string;
  createdAt: Date;
}

const OtpSchema = new Schema<IOtp>({
  phoneNumber: { type: String, required: true },
  otp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 300 } // expires in 5 minutes
});

export const Otp = model<IOtp>("Otp", OtpSchema);