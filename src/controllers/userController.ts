import { Request, Response } from "express";
import { User } from "../models/User";
import { Booking } from "../models/Booking";
import { Feeling } from "../models/Feeling";
import { Types } from "mongoose";
import bcrypt from "bcrypt";
import { connectCassandraDB } from "../config/cassandra";
import { v4 as uuidv4 } from "uuid";

export const createUser = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      fullName,
      userName,
      phoneNumber,
      email,
      password,
      DOB,
      ageGroup,
      gender,
      profession,
      maritalStatus,
      pictureUrl,
      language,
    } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      userId,
      fullName,
      userName,
      phoneNumber,
      email,
      password: hashedPassword,
      DOB,
      ageGroup,
      gender,
      profession,
      maritalStatus,
      pictureUrl,
      language,
    });

    return res
      .status(201)
      .json({ userId: user.userId, message: "User created successfully" });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({
      fullName: user.fullName,
      userName: user.userName,
      phoneNumber: user.phoneNumber,
      email: user.email,
      DOB: user.DOB,
      ageGroup: user.ageGroup,
      gender: user.gender,
      profession: user.profession,
      maritalStatus: user.maritalStatus,
      pictureUrl: user.pictureUrl,
      language: user.language,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getUserBookings = async (req: Request, res: Response) => {
  const { userId, page } = req.params;
  try {
    const pg = parseInt(page) || 0;
    const bookings = await Booking.find({ customerId: userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .skip(pg);
    return res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      data: bookings,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
export const updateBookings = async (req: Request, res: Response) => {
  const { page, meetStatus, cancelReason, finished, meetTime, _id } = req.body;
  try {
    const pg = parseInt(page) || 0;
    const query: any = {};
    if (meetStatus) query.meetStatus = meetStatus;
    if (cancelReason) query.cancelReason = cancelReason;
    if (finished) query.finished = finished;
    if (meetTime) query.meetTime = meetStatus;
    const bookings = await Booking.findByIdAndUpdate({ _id: _id }, query);

    return res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      data: bookings,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    const {
      fullName,
      userName,
      phoneNumber,
      email,
      password,
      DOB,
      ageGroup,
      gender,
      profession,
      maritalStatus,
      pictureUrl,
      language,
    } = req.body;

    const updateFields: any = {};

    if (fullName) updateFields.fullName = fullName;
    if (userName) updateFields.userName = userName;
    if (phoneNumber) updateFields.phoneNumber = phoneNumber;
    if (email) updateFields.email = email;
    if (DOB) updateFields.DOB = DOB;
    if (ageGroup) updateFields.ageGroup = ageGroup;
    if (gender) updateFields.gender = gender;
    if (profession) updateFields.profession = profession;
    if (maritalStatus) updateFields.maritalStatus = maritalStatus;
    if (pictureUrl) updateFields.pictureUrl = pictureUrl;
    if (language) updateFields.language = language;

    const user = await User.findOneAndUpdate(
      { userId },
      { $set: updateFields },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ message: "Profile updated successfully", user });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const updateFeeling = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { feeling } = req.body;
  try {
    const updated = await Feeling.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { feeling, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    return res.json({
      message: "Feeling updated successfully",
      feeling: updated.feeling,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getFeeling = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const feelingDoc = await Feeling.findOne({
      userId: new Types.ObjectId(userId),
    });
    if (!feelingDoc) return res.status(404).json({ error: "Feeling not set" });
    return res.json({
      feeling: feelingDoc.feeling,
      updatedAt: feelingDoc.updatedAt,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
//CHECK DEBDOOT
export const newAddFeeling = async (req: Request, res: Response) => {
  try {
    const client = await connectCassandraDB();
    const { user_id, feeling } = req.body;

    const validFeelings = [
      "Happy",
      "Sad",
      "Angry",
      "Disgusted",
      "Anxious",
      "Scared",
      "Excited",
      "Loved",
      "Surprised",
    ];

    if (!user_id || !feeling || !validFeelings.includes(feeling)) {
      return res.status(400).end();
    }

    const timestamp = new Date(); // current time
    const date = timestamp.toISOString().split("T")[0]; // e.g., '2025-07-18'

    const query = `
      INSERT INTO user_feelings (user_id, date, timestamp, feeling)
      VALUES (?, ?, ?, ?)
    `;

    const params = [user_id, date, timestamp, feeling];

    client.execute(query, params, { prepare: true });

    return res.status(200).end();
  } catch (error) {
    console.error("Error adding feeling:", error);
    return res.status(500).end();
  }
};
