import express from "express";
import cors from "cors";
import path from "path";
import connectmongo from "./database/db.js";
import dotenv from "dotenv";
import loginRoute from "./routes/user/loginRoute.js";
import assetRoute from "./routes/asset/assetRoute.js";
import employeeRoute from "./routes/user/employeeRoute.js";
import AppError from "./utils/AppError.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const errorMiddleware = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode || 400).json({
      statusCode: err.statusCode || 400,
      message: err.message,
      success: false,
      data: null,
    });
  }

  console.error(err);
  return res.status(500).json({
    statusCode: 500,
    message: "Internal Server Error",
    success: false,
    data: null,
  });
};

app.use(
  cors({
    origin: "http://localhost:5173",
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
app.use(express.json());

app.use("/api", loginRoute);
app.use("/api", assetRoute);
app.use("/api", employeeRoute);

app.use(errorMiddleware);

connectmongo()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed", err);
    process.exit(1);
  });
