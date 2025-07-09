import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { Otp } from "../models/Otp";
import { Therapist } from "../models/Therapist";
import { User } from "../models/User";

// USER LOGIN (username/password or OTP)
export const userLogin = async (req: Request, res: Response) => {
  const { type, username, password, phoneNumber } = req.body;
  try {
    // Type 1: Username/password
    if (type === 1 && username && password) {
      const user = await User.findOne({ userName: username });
      if (!user) return res.status(404).json({ error: "User not found" });

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) return res.status(401).json({ error: "Incorrect password" });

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

      // Send OTP (replace with your SMS provider)
      // await axios.post("https://www.fast2sms.com/dev/bulkV2", { ... });

      return res.json({ message: "OTP sent successfully" });
    } else {
      return res.status(400).json({ error: "Invalid login type or missing credentials" });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

// USER OTP VERIFY
export const userVerifyOtp = async (req: Request, res: Response) => {
  const { phoneNumber, otp } = req.body;
  try {
    const record = await Otp.findOne({ phoneNumber });
    if (!record) return res.status(404).json({ error: "OTP not found or expired" });
    if (record.otp !== otp) return res.status(401).json({ error: "Incorrect OTP" });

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

// THERAPIST LOGIN (username/password only)
export const therapistLogin = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    const therapist = await Therapist.findOne({ username });
    if (!therapist) return res.status(404).json({ error: "Therapist not found" });

    const passwordMatch = await bcrypt.compare(password, therapist.password);
    if (!passwordMatch) return res.status(401).json({ error: "Incorrect password" });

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