// server/controllers/studentController.js
const { db, run, get, all } = require("../models/db");
const documentModel = require("../models/documentModel");

// Student dashboard data
exports.getDashboardData = (req, res, next) => {
  try {
    const { role, id } = req.user;
    if (role !== "student") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }

    const query = `
      SELECT 
        COUNT(id) as totalLogs,
        SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as approvedLogs,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pendingLogs,
        SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejectedLogs
      FROM logs 
      WHERE studentId = ?
    `;

    get(query, [id], (err, result) => {
      if (err) return next(err);
      // ensure numeric values returned as numbers
      result = result || { totalLogs: 0, approvedLogs: 0, pendingLogs: 0, rejectedLogs: 0 };
      res.json({
        totalLogs: Number(result.totalLogs || 0),
        approvedLogs: Number(result.approvedLogs || 0),
        pendingLogs: Number(result.pendingLogs || 0),
        rejectedLogs: Number(result.rejectedLogs || 0),
      });
    });
  } catch (err) {
    next(err);
  }
};

// Get log + feedbacks (feedback returned as array)
exports.getLogFeedback = (req, res, next) => {
  try {
    const { role, id } = req.user;
    const logId = Number(req.params.id);

    if (role !== "student") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }
    if (!logId) {
      const err = new Error("Invalid log id");
      err.statusCode = 400;
      return next(err);
    }

    // First, get the log and ensure it belongs to the student
    get(`SELECT * FROM logs WHERE id = ? AND studentId = ?`, [logId, id], (err, logRow) => {
      if (err) return next(err);
      if (!logRow) {
        const e = new Error("Log not found");
        e.statusCode = 404;
        return next(e);
      }

      // Then get feedbacks for that log including supervisor info
      all(
        `SELECT f.id, f.content, f.createdAt, u.id as supervisorId, u.username as supervisorUsername, u.name as supervisorName
         FROM feedback f
         JOIN users u ON u.id = f.supervisorId
         WHERE f.logId = ?
         ORDER BY f.createdAt DESC`,
        [logId],
        (err, feedbackRows) => {
          if (err) return next(err);
          res.json({
            log: logRow,
            feedback: feedbackRows || []
          });
        }
      );
    });
  } catch (err) {
    next(err);
  }
};

// Update student profile (username only for now)
exports.updateProfile = (req, res, next) => {
  try {
    const { role, id } = req.user;
    const { username, name } = req.body;

    if (role !== "student") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }
    if (!username && !name) {
      const err = new Error("At least one of username or name is required");
      err.statusCode = 400;
      return next(err);
    }

    // Build dynamic update
    const fields = [];
    const params = [];
    if (username) {
      fields.push("username = ?");
      params.push(username);
    }
    if (name) {
      fields.push("name = ?");
      params.push(name);
    }
    params.push(id);

    const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
    run(sql, params, (err, result) => {
      if (err) return next(err);
      res.json({ message: "Profile updated successfully" });
    });
  } catch (err) {
    next(err);
  }
};

// Batch delete documents (use documentModel to remove file + DB row)
exports.batchDeleteDocuments = async (req, res, next) => {
  try {
    const { role, id } = req.user;
    const { ids } = req.body;

    if (role !== "student") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }
    if (!Array.isArray(ids) || ids.length === 0) {
      const err = new Error("Invalid document IDs");
      err.statusCode = 400;
      return next(err);
    }

    // Validate IDs
    const validIds = ids.map(x => Number(x)).filter(x => Number.isInteger(x) && x > 0);
    if (validIds.length !== ids.length) {
      const err = new Error("Invalid document ID(s)");
      err.statusCode = 400;
      return next(err);
    }

    // Delete one by one (so file removal logic in documentModel runs)
    const deleteOne = (docId) => new Promise((resolve, reject) => {
      // ensure the document belongs to student
      get(`SELECT * FROM documents WHERE id = ? AND studentId = ?`, [docId, id], (err, doc) => {
        if (err) return reject(err);
        if (!doc) return resolve({ id: docId, deleted: 0, reason: "not found or not owned" });

        // call model's deleteDocument which removes file + DB row
        documentModel.deleteDocument(docId, (delErr, result) => {
          if (delErr) return reject(delErr);
          return resolve({ id: docId, deleted: 1 });
        });
      });
    });

    const results = [];
    for (const docId of validIds) {
      // eslint-disable-next-line no-await-in-loop
      const r = await deleteOne(docId);
      results.push(r);
    }

    const deletedCount = results.reduce((s, r) => s + (r.deleted || 0), 0);
    res.json({ message: `Deleted ${deletedCount} documents`, details: results });
  } catch (err) {
    next(err);
  }
};
