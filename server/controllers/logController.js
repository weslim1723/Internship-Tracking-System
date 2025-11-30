// server/controllers/logController.js
const { run, get, all } = require("../models/db");

// CREATE LOG (STUDENT)
exports.createLog = (req, res, next) => {
  const studentId = req.user.id;
  const { title, content, date } = req.body;

  if (!title || !content || !date) {
    const err = new Error("title, content, date are required");
    err.statusCode = 400;
    return next(err);
  }

  const sql = `
    INSERT INTO logs (studentId, title, content, date, status)
    VALUES (?, ?, ?, ?, 'Pending')
  `;

  run(sql, [studentId, title, content, date], (err, result) => {
    if (err) return next(err);
    res.json({ message: "Log created", logId: result.lastID });
  });
};

// GET LOGS (STUDENT / SUPERVISOR)
exports.getLogs = (req, res, next) => {
  const { role, id } = req.user;

  let sql, params;

  if (role === "student") {
    sql = `
      SELECT * FROM logs 
      WHERE studentId = ?
      ORDER BY date DESC
    `;
    params = [id];
  } else if (role === "supervisor") {
    sql = `
      SELECT l.*, u.username AS studentName
      FROM logs l
      JOIN users u ON u.id = l.studentId
      ORDER BY l.date DESC
    `;
    params = [];
  } else {
    const err = new Error("Access denied");
    err.statusCode = 403;
    return next(err);
  }

  all(sql, params, (err, rows) => {
    if (err) return next(err);
    res.json(rows);
  });
};

// SUPERVISOR: APPROVE / REJECT
exports.updateStatus = (req, res, next) => {
  const { role } = req.user;
  const { id } = req.params;
  const { status } = req.body;

  if (role !== "supervisor") {
    const err = new Error("Access denied");
    err.statusCode = 403;
    return next(err);
  }

  if (!["Approved", "Rejected"].includes(status)) {
    const err = new Error("Invalid status");
    err.statusCode = 400;
    return next(err);
  }

  run(
    `UPDATE logs SET status = ? WHERE id = ?`,
    [status, id],
    (err, result) => {
      if (err) return next(err);
      res.json({ message: "Status updated" });
    }
  );
};

// EDIT LOG (STUDENT)
exports.editLog = (req, res, next) => {
  const studentId = req.user.id;
  const { id } = req.params;
  const { title, content, date } = req.body;

  if (!title || !content || !date) {
    const err = new Error("title, content, date required");
    err.statusCode = 400;
    return next(err);
  }

  run(
    `UPDATE logs SET title=?, content=?, date=? WHERE id=? AND studentId=?`,
    [title, content, date, id, studentId],
    (err, result) => {
      if (err) return next(err);

      if (result.changes === 0) {
        const e = new Error("Not authorized or log not found");
        e.statusCode = 403;
        return next(e);
      }

      res.json({ message: "Log updated" });
    }
  );
};

// DELETE LOG
exports.deleteLog = (req, res, next) => {
  const studentId = req.user.id;
  const { id } = req.params;

  run(
    `DELETE FROM logs WHERE id=? AND studentId=?`,
    [id, studentId],
    (err, result) => {
      if (err) return next(err);

      if (result.changes === 0) {
        const e = new Error("Not authorized or log not found");
        e.statusCode = 403;
        return next(e);
      }

      res.json({ message: "Log deleted" });
    }
  );
};

// SUPERVISOR ADD FEEDBACK
exports.addFeedback = (req, res, next) => {
  const { role, id } = req.user;
  const { logId } = req.params;
  const { content } = req.body;

  if (role !== "supervisor") {
    const err = new Error("Access denied");
    err.statusCode = 403;
    return next(err);
  }

  if (!content) {
    const err = new Error("Feedback content required");
    err.statusCode = 400;
    return next(err);
  }

  const sql = `
    INSERT INTO feedback (logId, supervisorId, content)
    VALUES (?, ?, ?)
  `;

  run(sql, [logId, id, content], (err) => {
    if (err) return next(err);
    res.json({ message: "Feedback added" });
  });
};

// GET LOG BY ID
exports.getLogById = (req, res, next) => {
  const logId = req.params.id;

  get(`SELECT * FROM logs WHERE id = ?`, [logId], (err, row) => {
    if (err) return next(err);
    if (!row) {
      const e = new Error("Log not found");
      e.statusCode = 404;
      return next(e);
    }
    res.json(row);
  });
};
