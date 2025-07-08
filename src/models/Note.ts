import { Schema, model, Document, Types } from 'mongoose';

export interface INote extends Document { 
    bookingId: Types.ObjectId;
    doctorId: Types.ObjectId; 
    customerId: Types.ObjectId;
    note: string;
    createdAt: Date; 
}

const NoteSchema = new Schema({ 
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true }, 
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, 
    note: { type: String, required: true },
    createdAt: { type: Date, default: Date.now } 
});

export const Note = model<INote>('Note', NoteSchema);