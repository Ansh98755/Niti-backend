import { Request, Response } from "express";
import dayjs from "dayjs";
import { Booking } from "../models/Booking";
import { Therapist } from "../models/Therapist";
import { User } from "../models/User";
import { getAvailableMeetLink, releaseMeetLink } from "../utils/meetLink";
interface AuthenticatedRequest extends Request {
  userId?: string;
}
export const createBooking = async (req: Request, res: Response) => {
  const { therapistId, customerId, date, time } = req.body;
  try {
    const therapist = await Therapist.findById(therapistId);
    if (!therapist)
      return res.status(404).json({ error: "Therapist not found" });

    const customer = await User.findById(customerId);
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const meetTime = dayjs(`${date}T${time}:00`).toDate();
    const dayName = dayjs(meetTime).format("dddd").toLowerCase();
    const timeSlot = dayjs(meetTime).format("HH:mm");
    const slots = therapist.availability.get(dayName) ?? [];
    if (!slots.includes(timeSlot)) {
      return res
        .status(400)
        .json({ error: "Slot not in therapist availability" });
    }
    const conflict = await Booking.findOne({ therapistId, meetTime });
    if (conflict) {
      return res.status(400).json({ error: "Slot already booked" });
    }
    const meetLink = getAvailableMeetLink();
    if (!meetLink) {
      return res
        .status(503)
        .json({ error: "No available meet links. Please try again later." });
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
      meetLink,
    });
    return res.status(201).json({ bookingId: booking._id, meetLink });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
export const createBooking2 = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const {
      therapistId,
      therapistName,
      customerName,
      meetDate,
      meetTime , 
      meetLink,
      charge,
    } = req.body;

    console.log("What is coming in  body ", req.body);
    
    
    const customerId = req.userId;
    const createResponse = await Booking.create({
      therapistId,
      therapistName,
      customerName,
      customerId,
      charge,
      meetDate,
      meetTime,
      meetLink,
    });

    if (!createResponse) {
      return res.status(400).json({
        apiSuccess: 0,
        resSuccess: 0,
        data: createResponse,
        message: "Some error occur",
      });
    }
    return res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      data: createResponse,
    });
  } catch (error: any) {
    return res.status(500).json({
      apiSuccess: -1,
      resSuccess: 0,
      error: error.message,
    });
  }
};
//No need of this now as there is one function that caters all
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

//Get all for admin
//Get by Date and by the user id
//Get by Therapist id and date etc
//One function for all
export const getBooking = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const customer_id = req.userId;
  const booking = await Booking.find({ _id: id, customerId: customer_id })
    .populate("therapistId", "name expertise pictureUrl")
    .populate("customerId", "fullName email phoneNumber")
    .lean();
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  return res.json(booking);
};
export const getBookingCondition = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const { therapistId, customerId, date, page } = req.body;
    const query: any = {};

    if (therapistId) query.therapistId = therapistId;
    if (customerId) query.customerId = req.userId;

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.meetTime = { $gte: startDate, $lte: endDate };
    }

    if (Object.keys(query).length === 0) {
      return res.status(400).json({
        apiSuccess: 0,
        resSuccess: 0,
        message: "No filter conditions provided",
      });
    }

    const bookings = await Booking.find(query)
      .select(
        "therapistId customerId  charge meetTime meetLink finished meetStatus meetDate createdAt"
      )
      .populate("therapistId", "fullname")
      .populate("customerId", "fullName")
      .lean()
      .limit(10)
      .skip(page || 0);

    if (!bookings || bookings.length === 0) {
      return res.status(404).json({
        apiSuccess: 0,
        resSuccess: 0,
        data: [],
        message: "No bookings found",
      });
    }

    return res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      data: bookings,
    });
  } catch (error: any) {
    return res.status(500).json({
      apiSuccess: -1,
      resSuccess: 0,
      error: error.message,
    });
  }
};

export const updateBookings = async (req: Request, res: Response) => {
  const { page, meetStatus, cancelReason, finished, meetTime, _id,meetDate } = req.body;
  try {
    const pg = parseInt(page) || 0;
    const query: any = {};
    if (meetStatus) query.meetStatus = meetStatus;
    if (cancelReason) query.cancelReason = cancelReason;
    if (finished) query.finished = finished;
    if (meetTime) query.meetTime = meetTime;
    if (meetDate) query.meetDate = meetDate;
    const bookings = await Booking.findByIdAndUpdate({ _id: _id }, query,{ new: true });

    return res.status(200).json({
      apiSuccess: 1,
      resSuccess: 1,
      data: bookings,
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
};
