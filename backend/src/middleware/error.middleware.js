function notFound(req, res) {
  return res.status(404).json({ status: "error", message: "Route not found" });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === "23505") {
    return res.status(409).json({ status: "error", message: "A unique value already exists" });
  }
  if (error.code === "23503") {
    return res.status(400).json({ status: "error", message: "A referenced record does not exist" });
  }
  console.error(error);
  return res.status(error.statusCode || 500).json({
    status: "error",
    message: error.statusCode ? error.message : "Internal server error",
  });
}

module.exports = { notFound, errorHandler };
