import { FeedBack } from "../../models/Feedback";

class feedBack {
  async createFeedback(
    data: {
      psyco_id: string;
      feedback: string;
      customer_id: string;
      rating: number;
      customerName: string;
    },
    callBack: any
  ) {
    try {
      const feedback = new FeedBack({
        bookingId: data.psyco_id,
        doctorId: data.psyco_id,
        customerId: data.customer_id,
        feedback: data.feedback,
        rating: data.rating,
        customerName: data.customerName,
      });
      await feedback.save();
      return callBack({
        apiSuccess: 1,
        resSuccess: 1,
        message: "Feedback created successfully",
      });
    } catch (error) {
      console.error("Error in createFeedback:", error);
      return callBack({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Internal server error",
      });
    }
  }
  async getAllFeedBackOfClient(data: { customer_id: string; page?: number }) {
    try {
      const response = await FeedBack.find({})
        .limit(10)
        .skip((data.page || 0) * 10)
        .sort({ createdAt: -1 });
      if (!response || response.length === 0) {
        return {
          apiSuccess: 0,
          resSuccess: 0,
          message: "No feedback found",
        };
      }
      return {
        apiSuccess: 1,
        resSuccess: 1,
        message: "Feedbacks found",
        data: response,
      };
    } catch (error) {
      console.error("Error in getAllFeedBackOfClient:", error);
      return {
        apiSuccess: 0,
        resSuccess: 0,
        message: "Internal server error",
      };
    }
  }
  async getSingleFeedback(
    data: {
      bookingId: string;
      doctorId: string;
    },
    callBack: any
  ) {
    try {
      const feedback = await FeedBack.findOne({
        bookingId: data.bookingId,
        doctorId: data.doctorId,
      }).select({
        feedback: 1,
        rating: 1,
        customerName: 1,
        createdAt: 1,
      });
      if (!feedback) {
        return callBack({
          apiSuccess: 0,
          resSuccess: 0,
          message: "No feedback found",
        });
      }
      return callBack({
        apiSuccess: 1,
        resSuccess: 1,
        message: "Feedback found",
        data: feedback,
      });
    } catch (error) {
      console.error("Error in getFeedback:", error);
      return callBack({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Internal server error",
      });
    }
  }
  async getAllFeedbackOfDoctor(
    data: { doctorId: string; page?: number },
    callBack: any
  ) {
    try {
      const response = await FeedBack.find({ doctorId: data.doctorId })
        .limit(10)
        .skip((data.page || 0) * 10)
        .sort({ createdAt: -1 });
      if (!response || response.length === 0) {
        return callBack({
          apiSuccess: 0,
          resSuccess: 0,
          message: "No feedback found",
        });
      }
      return callBack({
        apiSuccess: 1,
        resSuccess: 1,
        message: "Feedbacks found",
        data: response,
      });
    } catch (error) {
      console.error("Error in getAllFeedbackOfDoctor:", error);
      return callBack({
        apiSuccess: 0,
        resSuccess: 0,
        message: "Internal server error",
      });
    }
  }
}
