import { Request, Response } from "express";
import { User } from "../models/User";
import { Booking } from "../models/Booking";
import bcrypt from "bcrypt";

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
      language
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
      language
    });

    return res.status(201).json({ userId: user.userId, message: "User created successfully" });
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
      userId: user.userId,
      fullName: user.fullName,
      userName: user.userName,
      phoneNumber: user.phoneNumber,
      email: user.email,
      password: user.password,
      DOB: user.DOB,
      ageGroup: user.ageGroup,
      gender: user.gender,
      profession: user.profession,
      maritalStatus: user.maritalStatus,
      pictureUrl: user.pictureUrl,
      language: user.language
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const getUserBookings = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const bookings = await Booking.find({ customerId: userId }).sort({ meetTime: 1 });
    return res.json(bookings);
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
      language
    } = req.body;

    const user = await User.findOneAndUpdate(
      { userId },
      {
        $set: {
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
          language
        }
      },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ message: "Profile updated successfully", user });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

export const updateFeeling = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { feeling } = req.body;
  try {
    const user = await User.findOneAndUpdate(
      { userId },
      { $set: { feeling } },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ message: "Feeling updated successfully", user });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};

