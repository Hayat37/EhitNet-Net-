function validateBody(fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return typeof value !== "string" || value.trim().length === 0;
    });
    if (missing.length) {
      return res.status(400).json({
        status: "error",
        message: `Missing required fields: ${missing.join(", ")}`,
      });
    }
    next();
  };
}

module.exports = { validateBody };
