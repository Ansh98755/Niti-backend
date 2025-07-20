import { Schema, model, Document, Types } from "mongoose";

export interface IFeedBack extends Document { 
    bookingId: Types.ObjectId;
    doctorId: Types.ObjectId; 
    customerId: Types.ObjectId;
    customerName: string;
    feedback: string;
    rating: number;
    createdAt: Date; 
}

const FeedBackSchema = new Schema({ 
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true }, 
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    customerName: { type: String, required: true },
    feedback: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    createdAt: { type: Date, default: Date.now } 
});

export const FeedBack = model<IFeedBack>("FeedBack", FeedBackSchema);
