// server/controllers/supervisorController.js
const { db, run, get, all } = require("../models/db");

// View student list assigned to this supervisor
exports.getStudents = (req, res, next) => {
  try {
    const { role, id } = req.user;
    if (role !== "supervisor") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }

    const sql = `
      SELECT u.id, u.username, u.name
      FROM users u
      JOIN supervisor_student ss ON u.id = ss.studentId
      WHERE ss.supervisorId = ?
      ORDER BY u.username
    `;

    all(sql, [id], (err, rows) => {
      if (err) return next(err);
      res.json(rows || []);
    });
  } catch (err) {
    next(err);
  }
};

// Update supervisor profile (username/name)
exports.updateProfile = (req, res, next) => {
  try {
    const { role, id } = req.user;
    const { username, name } = req.body;

    if (role !== "supervisor") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }
    if (!username && !name) {
      const err = new Error("At least one of username or name is required");
      err.statusCode = 400;
      return next(err);
    }

    const fields = [];
    const params = [];
    if (username) { fields.push("username = ?"); params.push(username); }
    if (name) { fields.push("name = ?"); params.push(name); }
    params.push(id);

    const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
    run(sql, params, (err) => {
      if (err) return next(err);
      res.json({ message: "Profile updated successfully" });
    });
  } catch (err) {
    next(err);
  }
};
