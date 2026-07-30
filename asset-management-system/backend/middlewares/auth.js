import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError("No token provided", 401);
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
      next(new AppError("Invalid or expired token", 401));
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AppError("Unauthorized: User not authenticated", 401);
      }
      if (!roles.includes(req.user.role)) {
        throw new AppError("Access denied: Insufficient permissions", 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};