import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { Otp } from "../models/Otp";
import { Therapist } from "../models/Therapist";
import { User } from "../models/User";
import { sendOtp } from "../utils/sendOtp";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

// USER LOGIN (username/password or OTP)
// Will make more changes as we grow for version one this is enough
// Soumo
export const userLogin = async (req: Request, res: Response) => {
  const { type, password, phoneNumber } = req.body;

  try {
    if (type === 1 && phoneNumber && password) {
      const user = await User.findOne({ phoneNumber });
      if (!user) return res.status(404).json({ error: "User not found" });

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch)
        return res.status(401).json({ error: "Incorrect password" });

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, {
        expiresIn: "180d",
      });

      //Ayush this is for my post man test please dont use this process, DO use header to handel cookie
      //Else look at the middleware I created
      res.cookie("token", token, {
        secure: process.env.NODE_ENV === "production",
        maxAge: 180 * 24 * 60 * 60 * 1000,
        sameSite: "lax",
      });

      return res.json({
        message: "Login successful",
        token, // also return for mobile apps like Flutter
        fullName: user.fullName,
      });
    }

    // OTP login (type === 2)
    else if (type === 2 && phoneNumber) {
      const user = await User.findOne({ phoneNumber });
      if (!user) return res.status(404).json({ error: "User not found" });

      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      await Otp.create({ phoneNumber, otp, createdAt: new Date() });

      await sendOtp(phoneNumber, otp, process.env.FAST2SMS_API_KEY!);
      return res.json({ message: "OTP sent successfully" });
    }

    return res
      .status(400)
      .json({ error: "Invalid login type or missing credentials" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
export const userLogout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("token", {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.json({ message: "Logout successful" });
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
  const { phoneNumber, otp, password, fullName } = req.body;
  try {
    const record = await Otp.findOne({ phoneNumber });
    if (!record)
      return res.status(404).json({ error: "OTP not found or expired" });
    if (record.otp !== otp)
      return res.status(401).json({ error: "Incorrect OTP" });

    await Otp.deleteOne({ phoneNumber });

    const hashedPassword = await bcrypt.hash(password, 10);

    const response = await User.create({
      fullName,
      password: hashedPassword,
      phoneNumber,
    });

    if (response) {
      return res.status(200).json({
        message: "OTP Verification Successful",
        Verify: 1,
      });
    }
    return res.status(400).json({
      message: "OTP Verification Failed, Please try again",
      Verify: -1,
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
export const verificationProcess = async (req: Request, res: Response) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const { phoneNumber } = req.body;

  if (!phoneNumber || phoneNumber.length < 10) {
    return res.json({
      apiSuccess: 0,
      resSuccess: 0,
      message:
        "Phone number length cannot be less than 10. Please check the number you have typed in.",
    });
  }

  try {
    const validate = await User.countDocuments({ phoneNumber: phoneNumber });
    if (validate > 0) {
      return res.status(201).json({
        apiSuccess: 2,
        resSuccess: 1,
        message: "User with this phone number already exists please login",
      });
    }

    // Upsert: update if exists, else insert new
    const input = await Otp.findOneAndUpdate(
      { phoneNumber },
      { otp, createdAt: new Date() },
      { new: true, upsert: true } // new: return the updated doc; upsert: insert if not exists
    );

    if (input) {
      const otpSend = await sendOtp(
        phoneNumber,
        otp,
        process.env.FAST2SMS_API_KEY!
      );

      if (otpSend) {
        return res.status(200).json({
          apiSuccess: 1,
          resSuccess: 1,
          message: "OTP sent successfully",
        });
      } else {
        return res.status(500).json({
          apiSuccess: 0,
          resSuccess: 0,
          message: "Failed to send OTP",
          otp: otpSend,
        });
      }
    } else {
      return res.json({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Something went wrong",
      });
    }
  } catch (error) {
    return res.status(500).json({
      apiSuccess: 0,
      resSuccess: 0,
      message: "Something went wrong",
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

// export const CreateUserProfile = async (req: Request, res: Response) => {
//   const { fullName, password, phoneNumber } = req.body;

//   if (!fullName || !password || !phoneNumber) {
//     return res.status(400).json({
//       apiSuccess: 0,
//       resSuccess: 0,
//       message: "All fields are required",
//     });
//   }

//   try {
//     const hashedPassword = await bcrypt.hash(password, 10);

//     const response = await User.create({
//       fullName,
//       password: hashedPassword,
//       phoneNumber,
//     });

//     if (!response) {
//       return res.status(400).json({
//         apiSuccess: 0,
//         resSuccess: 0,
//         message: "User creation failed",
//         data: response,
//       });
//     } else {
//       return res.status(200).json({
//         apiSuccess: 1,
//         resSuccess: 1,
//         data: response,
//       });
//     }
//   } catch (err: any) {
//     return res.status(500).json({
//       apiSuccess: 0,
//       resSuccess: 0,
//       error: err,
//     });
//   }
// };

//will use this late when needed not now
export const LoginTherapistProfile = async (req: Request, res: Response) => {
  const { username, password, phoneNumber } = req.body;
  try {
  } catch (err: any) {}
};
