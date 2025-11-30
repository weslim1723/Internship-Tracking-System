// Unified error response format middleware
const errorHandler = (err, req, res, next) => {
  // Default error status codes and messages
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Database-related error handling
  if (err.message.includes("SQLITE_CONSTRAINT")) {
    statusCode = 400;
    if (err.message.includes("UNIQUE constraint failed")) {
      message = "Resource already exists (duplicate entry)";
    } else if (err.message.includes("FOREIGN KEY constraint failed")) {
      message = "Related resource not found (foreign key error)";
    } else {
      message = "Database constraint error";
    }
  }

  // JWT-related errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
  }

  // Output error logs (development environment)
  console.error(`[Error] ${statusCode}: ${message}`, err.stack);

  // Unified response format
  res.status(statusCode).json({ message });
};

// 404 error handling
const notFound = (req, res, next) => {
  const err = new Error(`Not Found - ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

module.exports = { errorHandler, notFound };
