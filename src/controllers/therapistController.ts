import { Request, Response } from "express";
import { Therapist } from "../models/Therapist";
import { Booking } from "../models/Booking";
import dayjs from "dayjs";
import bcrypt from "bcrypt";

export const createTherapistProfile = async (req: Request, res: Response) => {
  try {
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
      availability,
      joinedAt,
      phoneNumber,
      meetLink,
      priority,
      message,
    } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const response = await Therapist.create({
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
      availability,
      joinedAt,
      phoneNumber,
      meetLink,
      priority,
      message,
    });

    if (!response) {
      return res.status(400).json({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Therapist creation failed",
        data: response,
      });
    }

    return res.status(201).json({
      apiSuccess: 1,
      resSuccess: 1,
      message: "Therapist profile created successfully",
      data: response,
    });
  } catch (error: any) {
    return res.status(500).json({
      apiSuccess: -1,
      resSuccess: 0,
      error: error.message,
    });
  }
};
export const getTherapistsList = async (req: Request, res: Response) => {
  try {
    const therapists = await Therapist.find(
      {},
      {
        fullname: 1,
        experience: 1,
        expertise: 1,
        priority: 1,
      }
    );

    if (!therapists || therapists.length === 0) {
      return res.json({
        apiSuccess: 0,
        resSuccess: 0,
        data: [],
        message: "Data not found",
      });
    } else {
      return res.json({
        apiSuccess: 1,
        resSuccess: 1,
        data: therapists,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      apiSuccess: -1,
      resSuccess: 0,
      error: error.message,
    });
  }
};

//Date slot is not working or there is some problem with this to understand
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
export const getWorkingDays = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        apiSuccess: 0,
        resSuccess: 0,
        message: "ID not found please try again",
      });
    }

    const response = await Therapist.findById(id, {
      availability: 1,
      meetLink: 1,
    }).lean(); // `lean()` returns a plain JS object, not a Mongoose document

    if (!response) {
      return res.status(404).json({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Therapist not found",
      });
    }

    res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      data: response,
    });
  } catch (error: any) {
    res.status(500).json({
      apiSuccess: -1,
      resSuccess: 0,
      error: error.message,
    });
  }
};
export const getTherapistTable = async (req: Request, res: Response) => {
  try {
    const response = await Therapist.find(
      {},
      {
        pictureUrl: 1,
        fullname: 1,
        experience: 1,
        expertise: 1,
        languages: 1,
        charge: 1,
      }
    );

    if (!response) {
      return res.status(500).json({
        apiSuccess: 0,
        resSuccess: 0,
        data: response,
        message: "Something went wrong please try again",
      });
    } else {
      return res.status(200).json({
        apiSuccess: 1,
        resSuccess: 1,
        data: response,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      apiSuccess: -1,
      resSuccess: 0,
      error: error.message,
    });
  }
};
export const updateTherapistAvailability = async (
  req: Request,
  res: Response
) => {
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
  const { id } = req.params;
  try {
    const bookings = await Booking.find({ therapistId: id }).sort({
      meetTime: 1,
    });
    return res.json(bookings);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
