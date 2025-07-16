import { Request, Response } from "express";
import { Therapist } from "../models/Therapist";
import { Booking } from "../models/Booking";
import dayjs from "dayjs";
import bcrypt from "bcrypt";

export const createTherapist = async (req: Request, res: Response) => {
  const {
    username,
    fullname,
    password,
    name,
    gender,
    pictureUrl,
    experience,
    expertise,
    languages,
    qualifications,
    charge,
    companyCut,
    availability
  } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const doc = await Therapist.create({
      username,
      fullname,
      password: hashedPassword,
      name,
      gender,
      pictureUrl,
      experience,
      expertise,
      languages,
      qualifications,
      charge,
      companyCut,
      availability
    });
    return res.status(201).json({ therapistId: doc._id });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getTherapistsList = async (req: Request, res: Response) => {
  const therapists = await Therapist.find({}, "name experience expertise charge");
  const list = therapists.map((d) => ({
    id: d._id,
    name: d.name,
    experience: d.experience,
    expertise: d.expertise,
    charge: d.charge,
  }));
  return res.json(list);
};

export const getTherapist = async (req: Request, res: Response) => {
  const { id } = req.params;
  const therapist = await Therapist.findById(id);
  if (!therapist) return res.status(404).json({ error: "Therapist not found" });

  const now = dayjs();
  const days = [now, now.add(1, "day"), now.add(2, "day"), now.add(3, "day")];
  const availabilityNext3: Record<string, string[]> = {};

  for (let i = 0; i < days.length; i++) {
    const d = days[i];
    const dateStr = d.format("YYYY-MM-DD");
    const dayName = d.format("dddd").toLowerCase();
    // Always use .get for Map type
    let slots: string[] = therapist.availability.get(dayName) ?? [];

    // For today, filter out slots less than 3 hours from now
    if (i === 0) {
      const minTime = now.add(3, "hour");
      slots = slots.filter((slot) => {
        const slotTime = dayjs(`${dateStr}T${slot}:00`);
        return slotTime.isAfter(minTime);
      });
    }

    const start = d.startOf("day").toDate();
    const end = d.endOf("day").toDate();
    const bookings = await Booking.find({
      therapistId: therapist._id,
      meetTime: { $gte: start, $lte: end },
    });
    const bookedSlots = bookings.map((b) => dayjs(b.meetTime).format("HH:mm"));
    availabilityNext3[dateStr] = slots.filter((s) => !bookedSlots.includes(s));
  }

  return res.json({
    id: therapist._id,
    username: therapist.username,
    fullname: therapist.fullname,
    name: therapist.name,
    gender: therapist.gender,
    pictureUrl: therapist.pictureUrl,
    experience: therapist.experience,
    expertise: therapist.expertise,
    languages: therapist.languages,
    qualifications: therapist.qualifications,
    charge: therapist.charge,
    companyCut: therapist.companyCut,
    availability: availabilityNext3,
    joinedAt: therapist.joinedAt,
  });
};

export const updateTherapistAvailability = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { availability } = req.body;
  try {
    const therapist = await Therapist.findByIdAndUpdate(
      id,
      { availability },
      { new: true }
    );
    if (!therapist) {
      return res.status(404).json({ error: "Therapist not found" });
    }
    return res.json({
      message: "Availability updated successfully",
      availability: therapist.availability,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getTherapistBookings = async (req: Request, res: Response) => {
  const { id } = req.params; // therapist id
  try {
    const bookings = await Booking.find({ therapistId: id }).sort({ meetTime: 1 });
    return res.json(bookings);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};