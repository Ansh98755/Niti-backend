import { Booking } from "../../models/Booking";

class PsycologyBooking {
  async getBooking(
    data: {
      psyco_id: string;
      bookingId?: string;
      date?: Date;
      bookingStatus?: string;
      page?: number;
    },
    callBack: any
  ) {
    try {
      let query: {
        psyco_id: string;
        bookingStatus?: string;
        bookingId?: string;
        createdAt?: Date | { $gte: Date; $lt: Date };
      } = {
        psyco_id: data.psyco_id,
      };
      if (data.bookingId) {
        query.bookingId = data.bookingId;
      }
      if (data.date) {
        query.createdAt = {
          $gte: new Date(data.date),
          $lt: new Date(data.date.getTime() + 24 * 60 * 60 * 1000),
        };
      }
      if (data.bookingStatus) {
        query.bookingStatus = data.bookingStatus;
      }
      const booking = await Booking.find(query, {
        _id: 0,
        __v: 0,
        bookingId: 1,
        customerId: 1,
        customerName: 1,
        meetTime: 1,
        createdAt: 1,
        bookingStatus: 1,
      })
        .limit(10)
        .skip(data.page || 0);
      if (!booking || booking.length === 0) {
        return callBack({
          apiSuccess: 0,
          resSuccess: 0,
          message: "no booking found",
        });
      }
      return callBack({
        apiSuccess: 1,
        resSuccess: 1,
        message: "booking found",
        data: booking,
      });
    } catch (error) {
      console.error("Error in getBooking:", error);
      return callBack({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Internal server error",
      });
    }
  }
  async getBookingById(
    data: { booking_id: string; psyco_id: string },
    callBack: any
  ) {
    try {
      let query: {
        psyco_id: string;
        bookingStatus?: string;
        bookingId?: string;
        createdAt?: Date | { $gte: Date; $lt: Date };
      } = {
        psyco_id: data.psyco_id,
        bookingId: data.booking_id,
      };

      const booking = await Booking.find(query, {
        _id: 0,
        __v: 0,
        bookingId: 1,
        customerId: 1,
        customerName: 1,
        meetTime: 1,
        createdAt: 1,
        bookingStatus: 1,
      });
      if (!booking || booking.length === 0) {
        return callBack({
          apiSuccess: 0,
          resSuccess: 0,
          message: "no booking found",
        });
      }
      return callBack({
        apiSuccess: 1,
        resSuccess: 1,
        message: "booking found",
        data: booking,
      });
    } catch (error) {
      console.error("Error in getBooking:", error);
      return callBack({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Internal server error",
      });
    }
  }
  async updateBooking(
    data: { psyco_id: string; bookingId: string; bookingStatus: string },
    callBack: any
  ) {
    try {
      const updatedBooking = await Booking.findOneAndUpdate({
        psyco_id: data.psyco_id,
        bookingId: data.bookingId,
        bookingStatus: data.bookingStatus,
      });
      if (!updatedBooking) {
        return callBack({
          apiSuccess: 0,
          resSuccess: 0,
          message: "Booking not found or already updated",
        });
      }
      return callBack({
        apiSuccess: 1,
        resSuccess: 1,
        message: "Booking updated successfully",
      });
    } catch (error) {
      console.error("Error in updateBooking:", error);
      return callBack({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Internal server error",
      });
    }
  }
  
}
