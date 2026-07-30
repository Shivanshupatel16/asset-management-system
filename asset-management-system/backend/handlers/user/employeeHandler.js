import ApiResponse from "../../utils/apiResponses.js";
import {
  createEmployeeService,
  getEmployeeService,
  editEmployeeService,
  deleteEmployeeService,
  getEmployeeByIdService,
} from "../../services/user/employeeService.js";

export const createEmployee = async (req, res, next) => {
  try {
    const user = await createEmployeeService(req.body);
    ApiResponse.send(res, 201, "Employee created successfully", user);
  } catch (error) {
    next(error); 
  }
};

export const getEmployee = async (req, res, next) => {
  try {
    const result = await getEmployeeService(req.query);
    ApiResponse.send(res, 200, "Employees fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await deleteEmployeeService(req.params.id);
    ApiResponse.send(res, 200, "Employee deleted successfully", employee);
  } catch (error) {
    next(error);
  }
};

export const editEmployee = async (req, res, next) => {
  try {
    const employee = await editEmployeeService(req.params.id, req.body);
    ApiResponse.send(res, 200, "Employee updated successfully", employee);
  } catch (error) {
    next(error);
  }
};

export const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await getEmployeeByIdService(req.params.id);
    ApiResponse.send(res, 200, "Employee fetched successfully", employee);
  } catch (error) {
    next(error);
  }
};