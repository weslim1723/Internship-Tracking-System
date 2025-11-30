const path = require("path");

// Allowed file types
const ALLOWED_FILE_TYPES = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'image/jpeg': '.jpg',
  'image/png': '.png'
};

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Middleware to validate file upload
const validateFileUpload = (req, res, next) => {
  // Check if files are present
  if (!req.files || Object.keys(req.files).length === 0) {
    const err = new Error("No files uploaded");
    err.statusCode = 400;
    return next(err);
  }

  const file = req.files.file;

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    const err = new Error("File too large. Maximum size is 5MB");
    err.statusCode = 413;
    return next(err);
  }

  // Check file type
  if (!ALLOWED_FILE_TYPES[file.mimetype]) {
    const err = new Error("Invalid file type. Allowed types: pdf, doc, docx, jpg, png");
    err.statusCode = 415;
    return next(err);
  }

  // Validation passed, continue processing
  next();
};

module.exports = { validateFileUpload };
