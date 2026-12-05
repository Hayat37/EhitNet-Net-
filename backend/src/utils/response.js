function success(res, statusCode, message, data) {
  return res.status(statusCode).json({ status: "success", message, data });
}

function error(res, statusCode, message, details) {
  return res.status(statusCode).json({
    status: "error",
    message,
    ...(details ? { details } : {}),
  });
}

module.exports = { success, error };
