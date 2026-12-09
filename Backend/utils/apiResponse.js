const apiResponse = (
  res,
  statusCode,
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
