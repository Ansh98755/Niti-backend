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
    finished: boolean;
    createdAt: Date; 
}

const BookingSchema = new Schema({ 
    therapistId: { type: Schema.Types.ObjectId, ref: 'Therapist', required: true }, 
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    therapistName: { type: String, required: true },
    customerName: { type: String, required: true },
    charge: { type: Number, required: true },
    companyCut: { type: Number, required: true },
    therapistCut: { type: Number, required: true },
    meetTime: { type: Date, required: true },
    meetLink: { type: String, required: true },
    finished: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now } 
});

BookingSchema.index({ therapistId: 1, meetTime: 1 });

export const Booking = model<IBooking>("Booking", BookingSchema);
