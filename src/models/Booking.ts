import { Schema, model, Document, Types } from "mongoose";

export interface IBooking extends Document {
  therapistId: Types.ObjectId;
  customerId: Types.ObjectId;
  therapistName: string;
  customerName: string;
  charge: number;
  companyCut: number;
  therapistCut: number;
  meetTime: Date;
  meetLink: string;
  createdAt: Date;
  bookingId: string;
}

const BookingSchema = new Schema({
  therapistId: {
    type: Schema.Types.ObjectId,
    ref: "Therapist",
    required: true,
    index: true,
  },
  bookingId: { type: String, required: true, unique: true, index: true },
  customerId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  therapistName: { type: String, required: true },
  customerName: { type: String, required: true },
  charge: { type: Number, required: true },
  companyCut: { type: Number },
  therapistCut: { type: Number },
  meetTime: { type: Date, required: true },
  meetLink: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  bookingStatus: {
    type: String,
    enum: ["pending", "confirmed", "cancelled", "completed"],
    default: "pending",
  },
});

BookingSchema.index({ therapistId: 1, meetTime: 1 });

export const Booking = model<IBooking>("Booking", BookingSchema);
