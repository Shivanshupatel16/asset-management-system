import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import generateToken from "../../constants/generateToken.js";
import AppError from "../../utils/AppError.js";

const loginService = async ({ email, password }) => {
  try {
    const user = await User.findOne({ email });
    
    if (!user) {
      return {
        statusCode: 401,
        message: "Invalid credentials",
        data: null,
      };
    }

    const match = await bcrypt.compare(password, user.password);
    
    if (!match) {
      return {
        statusCode: 401,
        message: "Invalid credentials",
        data: null,
      };
    }

    const token = generateToken(user);
    
    return {
      statusCode: 200,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    };
  } catch (error) {
    console.error("Login Service Error:", error);
    throw new AppError("An unexpected error occurred during login", 500);
  }
};

export default loginService;