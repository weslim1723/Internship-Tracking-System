// server/models/logModel.js
const { run, get, all } = require("./db");

// Force date to ISO string ("YYYY-MM-DD") for consistent sorting
function normalizeDate(dateString) {
  const date = new Date(dateString);
  if (isNaN(date)) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

const logModel = {
  // Create log
  createLog: (studentId, title, content, date, callback) => {
    const isoDate = normalizeDate(date);

    run(
      `INSERT INTO logs (studentId, title, content, date)
       VALUES (?, ?, ?, ?)`,
      [studentId, title, content, isoDate],
      callback
    );
  },

  // Get all logs of a student
  getStudentLogs: (studentId, callback) => {
    all(
      `SELECT * FROM logs
       WHERE studentId = ?
       ORDER BY date DESC`,
      [studentId],
      callback
    );
  },

  // Get a log by ID
  getLogById: (id, callback) => {
    get(`SELECT * FROM logs WHERE id = ?`, [id], callback);
  },

  // Update status
  updateLogStatus: (id, status, callback) => {
    run(
      `UPDATE logs SET status = ? WHERE id = ?`,
      [status, id],
      callback
    );
  },

  // Add feedback
  addFeedback: (logId, supervisorId, content, callback) => {
    run(
      `INSERT INTO feedback (logId, supervisorId, content)
       VALUES (?, ?, ?)`,
      [logId, supervisorId, content],
      callback
    );
  },

  // Get feedback (extended fields)
  getLogFeedback: (logId, callback) => {
    all(
      `SELECT f.*, u.username, u.name AS supervisorName, u.role AS supervisorRole
       FROM feedback f
       JOIN users u ON u.id = f.supervisorId
       WHERE f.logId = ?
       ORDER BY createdAt DESC`,
      [logId],
      callback
    );
  },

  // NEW — delete log
  deleteLog: (id, callback) => {
    run(`DELETE FROM logs WHERE id = ?`, [id], callback);
    // feedback is auto-deleted because of ON DELETE CASCADE
  }
};

module.exports = logModel;
