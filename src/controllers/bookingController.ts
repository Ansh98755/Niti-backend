import { Request, Response } from 'express';
import dayjs from 'dayjs';
import { Booking } from '../models/Booking';
import { Therapist } from '../models/Therapist';
import { User } from '../models/User';
import { getAvailableMeetLink, releaseMeetLink } from '../utils/meetLink';

export const createBooking = async (req: Request, res: Response) => {
    const { therapistId, customerId, date, time } = req.body;
    try {
        const therapist = await Therapist.findById(therapistId);
        if (!therapist) return res.status(404).json({ error: 'Therapist not found' });

        const customer = await User.findById(customerId);
        if (!customer) return res.status(404).json({ error: 'Customer not found' });

        const meetTime = dayjs(`${date}T${time}:00`).toDate();
        const dayName = dayjs(meetTime).format('dddd').toLowerCase();
        const timeSlot = dayjs(meetTime).format('HH:mm');
        const slots = therapist.availability.get(dayName) ?? [];
        if (!slots.includes(timeSlot)) {
            return res.status(400).json({ error: 'Slot not in therapist availability' });
        }
        const conflict = await Booking.findOne({ therapistId, meetTime });
        if (conflict) {
            return res.status(400).json({ error: 'Slot already booked' });
        }
        const meetLink = getAvailableMeetLink();
        if (!meetLink) {
            return res.status(503).json({ error: "No available meet links. Please try again later." });
        }
        const booking = await Booking.create({
            therapistId,
            customerId,
            therapistName: therapist.name,
            customerName: customer.fullName,
            charge: therapist.charge,
            companyCut: therapist.companyCut,
            therapistCut: therapist.charge - therapist.companyCut,
            meetTime,
            meetLink
        });
        return res.status(201).json({ bookingId: booking._id, meetLink });

    } catch (err: any) {
        return res.status(400).json({ error: err.message });
    }
};

export const finishBooking = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const booking = await Booking.findByIdAndUpdate(
      id,
      { finished: true },
      { new: true }
    );
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    releaseMeetLink(booking.meetLink);
    return res.json({ message: "Booking marked as finished", booking });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getBooking = async (req: Request, res: Response) => {
    const { id } = req.params;
    const booking = await Booking.findById(id)
        .populate('therapistId', 'name expertise pictureUrl')
        .populate('customerId', 'fullName email phoneNumber')
        .lean();
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    return res.json(booking);
};

