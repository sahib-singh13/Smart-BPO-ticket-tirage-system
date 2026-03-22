const logger = require("@smart-bpo/logger");

function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const message = err.message || "Internal server error";

  if (status >= 500) {
    logger.error({ err }, "Unhandled error");
  }

  res.status(status).json({ message });
}

module.exports = {
  errorHandler
};
