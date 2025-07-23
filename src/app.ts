import express, { ErrorRequestHandler } from "express";
import bodyParser from "body-parser";
import therapistRoutes from "./routes/therapistRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import postRoutes from "./routes/postRoutes";
import { connectCassandraDB } from "./config/cassandra";
import { connectMongoDB } from "./config/mongo";
import dotenv from "dotenv";
import loginRouter from "./routes/loginRoutes";
import wallRouter from "./routes/wallRouters";
import { verifyToken } from "./middleware";
import cookieParser from "cookie-parser";

dotenv.config();
connectMongoDB();
connectCassandraDB();

const app = express();
app.use(bodyParser.json());
app.use(cookieParser());
app.use("/api", loginRouter);
app.use("/api", verifyToken, therapistRoutes);
app.use("/api", verifyToken, bookingRoutes);
app.use("/api", verifyToken, postRoutes);
app.use("/api", verifyToken, wallRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
app.use(errorHandler);

export default app;
