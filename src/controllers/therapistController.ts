import { Request, Response } from "express";
import { Therapist } from "../models/Therapist";
import { Booking } from "../models/Booking";
import dayjs from "dayjs";
import bcrypt from "bcrypt";
interface AuthenticatedRequest extends Request {
  userId?: string;
}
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
export const getTherapist = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const { id } = req.params;
  console.log("User ID from token:", req.userId);
  const therapist = await Therapist.findById(id);
  if (!therapist) return res.status(404).json({ error: "Therapist not found" });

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
    charge: therapist.charge,
  });
};
export const getWorkingDays = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    console.log(req.userId);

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
