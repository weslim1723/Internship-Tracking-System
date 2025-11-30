const express = require("express");
const router = express.Router();
const logController = require("../controllers/logController");
const { verifyToken, checkRole } = require("../middlewares/authMiddleware");

// === Student routes ===
router.post("/", verifyToken, checkRole(['student']), logController.createLog);
router.put("/:id", verifyToken, checkRole(['student']), logController.editLog);
router.delete("/:id", verifyToken, checkRole(['student']), logController.deleteLog);

// === Common (student + supervisor) ===
router.get("/", verifyToken, checkRole(['student', 'supervisor']), logController.getLogs);

// === Supervisor-only actions ===
router.put("/status/:id", verifyToken, checkRole(['supervisor']), logController.updateStatus);

// Supervisor adds feedback to a log
router.post("/:id/feedback", verifyToken, checkRole(['supervisor']), logController.addFeedback);

module.exports = router;
