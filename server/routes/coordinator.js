const express = require("express");
const router = express.Router();
const { verifyToken, checkRole } = require("../middlewares/authMiddleware");
const coordinatorController = require("../controllers/coordinatorController");

// Use middleware for permission verification and remove manual verification within the controller.
router.get("/summary", verifyToken, checkRole(['coordinator']), coordinatorController.getStudentLogsSummary);
router.get("/relations", verifyToken, checkRole(['coordinator']), coordinatorController.getSupervisorRelations);
router.post("/assign", verifyToken, checkRole(['coordinator']), coordinatorController.assignStudents);

module.exports = router;
