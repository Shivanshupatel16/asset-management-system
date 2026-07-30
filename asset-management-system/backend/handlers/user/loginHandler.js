import loginService from "../../services/user/loginService.js";
import ApiResponse from "../../utils/apiResponses.js";

const login = async (req, res, next) => {
  try {
    const result = await loginService(req.body);
    ApiResponse.send(res, result.statusCode, result.message, result.data);
  } catch (error) {
    next(error); 
  }
};

export default login;