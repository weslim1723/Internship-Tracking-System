// server/routes/users.js
const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middlewares/authMiddleware");
const userModel = require("../models/userModel");

// GET /api/users/:id
// Return user info (name, username, role)
router.get("/:id", verifyToken, (req, res, next) => {
  const userId = req.params.id;

  userModel.findUserById(userId, (err, user) => {
    if (err) return next(err);
    if (!user) {
      const e = new Error("User not found");
      e.statusCode = 404;
      return next(e);
    }

    // Don't expose password!
    const safeUser = {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
    };

    res.json(safeUser);
  });
});

module.exports = router;
