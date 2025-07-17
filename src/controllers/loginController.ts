import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { Otp } from "../models/Otp";
import { Therapist } from "../models/Therapist";
import { User } from "../models/User";
import { sendOtp } from "../utils/sendOtp";
import dotenv from "dotenv";
dotenv.config();

// USER LOGIN (username/password or OTP)
export const userLogin = async (req: Request, res: Response) => {
  const { type, username, password, phoneNumber } = req.body;
  try {
    // Type 1: Username/password
    if (type === 1 && username && password) {
      const user = await User.findOne({ userName: username });
      if (!user) return res.status(404).json({ error: "User not found" });

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch)
        return res.status(401).json({ error: "Incorrect password" });

      return res.json({
        message: "Login successful",
        userId: user.userId,
        userName: user.userName,
        fullName: user.fullName,
      });
    }
    // Type 2: OTP login
    else if (type === 2 && phoneNumber) {
      const user = await User.findOne({ phoneNumber });
      if (!user) return res.status(404).json({ error: "User not found" });

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      await Otp.create({ phoneNumber, otp, createdAt: new Date() });

      // Send OTP using Fast2SMS
      try {
        await sendOtp(phoneNumber, otp, process.env.FAST2SMS_API_KEY!);
        return res.json({ message: "OTP sent successfully" });
      } catch (err: any) {
        return res.status(500).json({ error: "Failed to send OTP" });
      }
    } else {
      return res
        .status(400)
        .json({ error: "Invalid login type or missing credentials" });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const adminLogin = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminUsername || !adminPassword) {
      return res
        .status(500)
        .json({ error: "Admin credentials not configured" });
    }
    if (username !== adminUsername || password !== adminPassword) {
      return res.status(401).json({ error: "Invalid admin credentials" });
    }
    return res.json({ message: "Admin login successful" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  const { phoneNumber, otp } = req.body;
  try {
    const record = await Otp.findOne({ phoneNumber });
    if (!record)
      return res.status(404).json({ error: "OTP not found or expired" });
    if (record.otp !== otp)
      return res.status(401).json({ error: "Incorrect OTP" });

    await Otp.deleteOne({ phoneNumber });
    const user = await User.findOne({ phoneNumber });
    if (!user) return res.status(404).json({ error: "User not found" });

    return res.json({
      message: "OTP verified successfully",
      userId: user.userId,
      userName: user.userName,
      fullName: user.fullName,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const therapistLogin = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    const therapist = await Therapist.findOne({ username });
    if (!therapist)
      return res.status(404).json({ error: "Therapist not found" });

    const passwordMatch = await bcrypt.compare(password, therapist.password);
    if (!passwordMatch)
      return res.status(401).json({ error: "Incorrect password" });

    return res.json({
      message: "Login successful",
      therapistId: therapist._id,
      username: therapist.username,
      fullname: therapist.fullname,
      name: therapist.name,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
