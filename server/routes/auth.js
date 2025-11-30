// server/routes/auth.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// Register new user
router.post("/register", authController.register);

// Login
router.post("/login", authController.login);

// Forgot password — send reset email
router.post("/forgot-password", authController.forgotPassword);

// Reset password (via token in URL param)
router.post("/reset-password/:token", authController.resetPasswordByToken);

module.exports = router;
