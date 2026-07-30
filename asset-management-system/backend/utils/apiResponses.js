class ApiResponse {
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.success = statusCode >= 200 && statusCode < 400;
  }

  static send(res, statusCode, message, data = null) {
    return res.status(statusCode).json(new ApiResponse(statusCode, message, data));
  }
}

export default ApiResponse;