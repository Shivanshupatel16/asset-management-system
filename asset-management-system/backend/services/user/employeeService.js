import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import AppError from "../../utils/AppError.js";

export const createEmployeeService = async (data) => {
  try {
    const existingUser = await User.findOne({
      email: data.email,
    });

    if (existingUser) {
      throw new AppError("Email already exists", 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = new User({
      ...data,
      password: hashedPassword,
    });

    await user.save();
    return user;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while creating the employee", 500);
  }
};

export const getEmployeeService = async ({
  page = 1,
  limit = 8,
  search = "",
  department = "",
  role = "",
}) => {
  try {
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (department && department !== "All Departments") {
      filter.department = department;
    }

    if (role && role !== "All Roles") {
      filter.role = role;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const employees = await User.find(filter).skip(skip).limit(limitNum);
    const totalItems = await User.countDocuments(filter);

    return {
      employees,
      totalItems,
      currentPage: pageNum,
      totalPages: Math.ceil(totalItems / limitNum),
    };
  } catch (error) {
    throw new AppError("An unexpected error occurred while fetching employees", 500);
  }
};

export const deleteEmployeeService = async (id) => {
  try {
    const employee = await User.findByIdAndDelete(id);
    if (!employee) {
      throw new AppError("Employee not found", 404);
    }
    return employee;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while deleting the employee", 500);
  }
};

export const editEmployeeService = async (id, data) => {
  try {
    const employee = await User.findByIdAndUpdate(id, data, { new: true });
    if (!employee) {
      throw new AppError("Employee not found", 404);
    }
    return employee;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while updating the employee", 500);
  }
};

export const getEmployeeByIdService = async (id) => {
  try {
    const employee = await User.findById(id);
    if (!employee) {
      throw new AppError("Employee not found", 404);
    }
    return employee;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("An unexpected error occurred while fetching the employee", 500);
  }
};