// server/controllers/coordinatorController.js
const { db, get, all } = require("../models/db");

// Get statistics of all students' logs (with pagination)
exports.getStudentLogsSummary = (req, res, next) => {
  try {
    const { role } = req.user;
    if (role !== "coordinator") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const countQuery = `
      SELECT COUNT(*) as total
      FROM users u
      WHERE u.role = 'student'
    `;

    get(countQuery, [], (countErr, countResult) => {
      if (countErr) return next(countErr);

      const total = countResult ? Number(countResult.total || 0) : 0;
      const totalPages = Math.ceil(total / limit);

      const dataQuery = `
        SELECT 
          u.id AS studentId,
          u.username AS studentName,
          COUNT(l.id) AS totalLogs,
          SUM(CASE WHEN l.status = 'Approved' THEN 1 ELSE 0 END) AS approvedLogs,
          SUM(CASE WHEN l.status = 'Rejected' THEN 1 ELSE 0 END) AS rejectedLogs
        FROM users u
        LEFT JOIN logs l ON u.id = l.studentId
        WHERE u.role = 'student'
        GROUP BY u.id
        LIMIT ? OFFSET ?
      `;

      all(dataQuery, [limit, offset], (err, rows) => {
        if (err) return next(err);
        res.json({
          data: rows || [],
          pagination: {
            total,
            totalPages,
            currentPage: page,
            limit
          }
        });
      });
    });
  } catch (err) {
    next(err);
  }
};

// Get supervisor-student relations (with pagination)
exports.getSupervisorRelations = (req, res, next) => {
  try {
    const { role } = req.user;
    if (role !== "coordinator") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const countQuery = `SELECT COUNT(*) as total FROM supervisor_student`;
    get(countQuery, [], (countErr, countResult) => {
      if (countErr) return next(countErr);

      const total = countResult ? Number(countResult.total || 0) : 0;
      const totalPages = Math.ceil(total / limit);

      const dataQuery = `
        SELECT s.username AS supervisorName, st.username AS studentName
        FROM supervisor_student ss
        JOIN users s ON ss.supervisorId = s.id
        JOIN users st ON ss.studentId = st.id
        ORDER BY s.username
        LIMIT ? OFFSET ?
      `;

      all(dataQuery, [limit, offset], (err, rows) => {
        if (err) return next(err);
        res.json({
          data: rows || [],
          pagination: {
            total,
            totalPages,
            currentPage: page,
            limit
          }
        });
      });
    });
  } catch (err) {
    next(err);
  }
};

// Assign students to a supervisor
exports.assignStudents = (req, res, next) => {
  try {
    const { supervisorId, studentIds } = req.body;

    if (!supervisorId || !Array.isArray(studentIds) || studentIds.length === 0) {
      const err = new Error("Supervisor ID and student IDs are required");
      err.statusCode = 400;
      return next(err);
    }

    const { role } = req.user;
    if (role !== "coordinator") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }

    const deleteQuery = `
      DELETE FROM supervisor_student 
      WHERE studentId IN (${studentIds.map(() => "?").join(",")})
    `;

    const insertQuery = `
      INSERT INTO supervisor_student (supervisorId, studentId) 
      VALUES ${studentIds.map(() => "(?, ?)").join(",")}
    `;

    const insertParams = studentIds.flatMap(id => [supervisorId, id]);

    db.run(deleteQuery, studentIds, function (deleteErr) {
      if (deleteErr) return next(deleteErr);

      db.run(insertQuery, insertParams, function (insertErr) {
        if (insertErr) return next(insertErr);

        res.json({
          message: "Students successfully assigned",
          supervisorId,
          assigned: studentIds
        });
      });
    });
  } catch (err) {
    next(err);
  }
};
