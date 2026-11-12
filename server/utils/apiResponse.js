const { STATUS_CODES } = require("../constants/statusCodes");

const apiResponse = (
  res,
  statusCode = STATUS_CODES.OK,
  success,
  message,
  data = null
) => {
  return res.status(statusCode).json({
    statusCode,
    success,
    message,
    data
  });
};

module.exports = { apiResponse };
