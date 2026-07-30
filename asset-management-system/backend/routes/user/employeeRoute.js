import express from "express";
import {createEmployee,getEmployee,deleteEmployee,editEmployee,getEmployeeById} from "../../handlers/user/employeeHandler.js";
const router = express.Router();

router.post("/employees", createEmployee);
router.get("/employees", getEmployee);
router.delete("/employees/:id", deleteEmployee);
router.put("/employees/:id", editEmployee);
router.get("/employees/:id", getEmployeeById);

export default router;
