import express from "express";
import login from "../../handlers/user/loginHandler.js";
import {validateLogin} from "../../validators/authValidator.js";

const router = express.Router();
router.post("/login", validateLogin, login);

export default router;
