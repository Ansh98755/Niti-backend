import { Schema, model, Document, Types } from "mongoose";

export interface IBooking extends Document {
  therapistId: Types.ObjectId;
  customerId: Types.ObjectId;
  therapistName: string;
  customerName: string;
  charge: number;
  companyCut: number;
  therapistCut: number;
  meetDate: Date;
  meetLink: string;
  finished: boolean;
  meetStatus: "Booked" | "OnGoing" | "Rescheduled" | "Cancelled";
  cancelReason?: string;
  createdAt: Date;
  meetTime: string;
}

const BookingSchema = new Schema<IBooking>({
  therapistId: {
    type: Schema.Types.ObjectId,
    ref: "Therapist",
    required: true,
  },
  customerId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  therapistName: {
    type: String,
  },
  customerName: {
    type: String,
  },
  charge: {
    type: Number,
    required: true,
  },
  companyCut: {
    type: Number,
  },
  therapistCut: {
    type: Number,
  },
  meetDate: {
    type: Date,
    required: true,
  },
  meetLink: {
    type: String,
    required: true,
  },
  finished: {
    type: Boolean,
    default: false,
  },
  meetStatus: {
    type: String,
    enum: ["Booked", "OnGoing", "Rescheduled", "Cancelled"],
    default: "Booked",
  },
  cancelReason: {
    type: String,
  },
  meetTime: { type: String },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index to prevent double booking at same time for same therapist
BookingSchema.index({ therapistId: 1, meetDate: 1 });

export const Booking = model<IBooking>("Booking", BookingSchema);
