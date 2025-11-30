// server/controllers/authController.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const userModel = require("../models/userModel");
const { sendResetEmail } = require("../utils/sendEmail");

// ======================
// ENV CONFIG
// ======================
const SECRET_KEY = process.env.JWT_SECRET || "devsecret";
const TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

// Correct FRONTEND reset URL (support 5501 frontend)
let FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5501/client/pages/login/reset-password.html";

// Remove trailing slash (prevent "//?token=" issues)
FRONTEND_URL = FRONTEND_URL.replace(/\/$/, "");

// ======================
// AUTH CONTROLLER
// ======================
const authController = {

  // ----------------------
  // REGISTER
  // ----------------------
  register: async (req, res, next) => {
    const { name, username, password, role } = req.body;

    if (!username || !password || !role) {
      const err = new Error("All fields are required");
      err.statusCode = 400;
      return next(err);
    }

    try {
      const hashed = await bcrypt.hash(password, 10);

      userModel.createUser(name || null, username, hashed, role, (err, userId) => {
        if (err) return next(err);

        res.json({
          message: "User registered successfully",
          userId,
        });
      });
    } catch (err) {
      next(err);
    }
  },

  // ----------------------
  // LOGIN
  // ----------------------
  login: (req, res, next) => {
    const { username, password } = req.body;

    if (!username || !password) {
      const err = new Error("All fields are required");
      err.statusCode = 400;
      return next(err);
    }

    userModel.findUserByUsername(username, async (err, user) => {
      if (err) return next(err);
      if (!user) {
        const e = new Error("Invalid username or password");
        e.statusCode = 400;
        return next(e);
      }

      try {
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
          const e = new Error("Invalid username or password");
          e.statusCode = 400;
          return next(e);
        }

        const token = jwt.sign(
          { id: user.id, role: user.role },
          SECRET_KEY,
          { expiresIn: TOKEN_EXPIRES_IN }
        );

        res.json({
          message: "Login successful",
          token,
          role: user.role,
        });

      } catch (err) {
        next(err);
      }
    });
  },

  // ----------------------
  // FORGOT PASSWORD
  // ----------------------
  forgotPassword: async (req, res, next) => {
    const { username } = req.body;

    if (!username) {
      const err = new Error("Username (email) is required");
      err.statusCode = 400;
      return next(err);
    }

    try {
      userModel.findUserByUsername(username, async (err, user) => {
        if (err) return next(err);

        // Always respond success to avoid username enumeration
        if (!user) {
          return res.json({
            message: "If this email exists, a reset link has been sent."
          });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const expire = Date.now() + 60 * 60 * 1000;

        userModel.setResetToken(username, token, expire, async (err2) => {
          if (err2) return next(err2);

          // Build reset link (ensure formatting)
          const resetLink = `${FRONTEND_URL}?token=${token}`;

          try {
            await sendResetEmail(username, resetLink);

            return res.json({
              message: "If this email exists, a reset link has been sent."
            });
          } catch (mailErr) {
            console.error("Mail error:", mailErr);

            // Clear token on error
            userModel.clearResetToken(username, () => {});
            return res.json({
              message: "If this email exists, a reset link has been sent."
            });
          }
        });
      });

    } catch (err) {
      next(err);
    }
  },

  // ----------------------
  // RESET PASSWORD BY TOKEN
  // ----------------------
  resetPasswordByToken: async (req, res, next) => {
    const token = req.params.token;
    const { newPassword } = req.body;

    if (!token || !newPassword) {
      const err = new Error("Token and new password are required");
      err.statusCode = 400;
      return next(err);
    }

    try {
      userModel.findUserByResetToken(token, async (err, user) => {
        if (err) return next(err);

        if (!user) {
          const e = new Error("Invalid or expired token");
          e.statusCode = 400;
          return next(e);
        }

        // Check expire
        if (!user.reset_expire || user.reset_expire < Date.now()) {
          userModel.clearResetToken(user.username, () => {});

          const e = new Error("Token expired");
          e.statusCode = 400;
          return next(e);
        }

        try {
          const hashed = await bcrypt.hash(newPassword, 10);

          userModel.updatePasswordById(user.id, hashed, (updErr) => {
            if (updErr) return next(updErr);

            // remove token
            userModel.clearResetToken(user.username, () => {});

            return res.json({
              message: "Password has been reset successfully"
            });
          });

        } catch (hashErr) {
          next(hashErr);
        }
      });

    } catch (err) {
      next(err);
    }
  },

};

module.exports = authController;
