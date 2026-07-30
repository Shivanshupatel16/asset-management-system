import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";
import connectmongo from "./database/db.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await connectmongo();

    const hashedPassword = await bcrypt.hash("Admin123", 10);

    const admin = new User({
      name: "Admin",
      email: "admin@gmail.com",
      password: hashedPassword,
      department: "Management",
      designation: "Admin",
      phone: "9999999999",
      role: "Admin",
    });

    await admin.save();

    console.log("Admin created successfully");

    process.exit();
  } catch (error) {
    console.log(error.message);
    process.exit();
  }
};

createAdmin();
