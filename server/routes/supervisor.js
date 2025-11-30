const express = require("express");
const router = express.Router();
const supervisorController = require("../controllers/supervisorController");
const logController = require("../controllers/logController");
const { verifyToken, checkRole } = require("../middlewares/authMiddleware");

// View assigned students
router.get("/students", verifyToken, checkRole(["supervisor"]), supervisorController.getStudents);

// Update profile
router.put("/profile", verifyToken, checkRole(["supervisor"]), supervisorController.updateProfile);

// === Supervisor log management ===

// Get all logs from assigned students
router.get("/logs", verifyToken, checkRole(["supervisor"]), logController.getLogs);

// Get specific log
router.get("/logs/:id", verifyToken, checkRole(["supervisor"]), logController.getLogById);

// Approve / Reject log
router.put("/logs/:id/status", verifyToken, checkRole(["supervisor"]), logController.updateStatus);

// Write feedback
router.post("/logs/:id/feedback", verifyToken, checkRole(["supervisor"]), logController.addFeedback);

module.exports = router;
