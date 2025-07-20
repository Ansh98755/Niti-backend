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

dotenv.config();
connectMongoDB();
connectCassandraDB();

const app = express();
app.use(bodyParser.json());
app.use("/api", therapistRoutes);
app.use("/api", bookingRoutes);
app.use("/api", postRoutes);
app.use("/api", loginRouter);
app.use("/api", wallRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
app.use(errorHandler);

export default app;
