const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");
const { verifyToken, checkRole } = require("../middlewares/authMiddleware"); // 引入中间件

// Student dashboard data
router.get("/dashboard", verifyToken, checkRole(["student"]), studentController.getDashboardData);
// Get logs and feedback
router.get("/logs/:id/feedback", verifyToken, checkRole(["student"]), studentController.getLogFeedback);
// Update student profile
router.put("/profile", verifyToken, checkRole(["student"]), studentController.updateProfile);
// Batch delete documents
router.delete("/documents/batch-delete", verifyToken, checkRole(["student"]), studentController.batchDeleteDocuments);
module.exports = router;
// Get student profile (NEW)
router.get("/profile", verifyToken, checkRole(["student"]), (req, res, next) => {
  const userId = req.user.id;
  const userModel = require("../models/userModel");

  userModel.findUserById(userId, (err, user) => {
    if (err) return next(err);
    if (!user) {
      const e = new Error("User not found");
      e.statusCode = 404;
      return next(e);
    }
    res.json({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role
    });
  });
});
