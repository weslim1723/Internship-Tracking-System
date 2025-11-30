// server/models/userModel.js
const { run, get, all } = require("./db");

const userModel = {
  // CREATE USER
  createUser: (name, username, hashedPassword, role, callback) => {
    run(
      `INSERT INTO users (name, username, password, role) VALUES (?, ?, ?, ?)`,
      [name || null, username, hashedPassword, role],
      (err, result) => {
        if (err) return callback(err);
        return callback(null, result.lastID);
      }
    );
  },

  // FIND USER (BY USERNAME)
  findUserByUsername: (username, callback) => {
    get(`SELECT * FROM users WHERE username = ?`, [username], callback);
  },

  // FIND USER (BY ID)
  findUserById: (id, callback) => {
    get(`SELECT * FROM users WHERE id = ?`, [id], callback);
  },

  // UPDATE PASSWORD (BY USERNAME)
  updatePassword: (username, hashedPassword, callback) => {
    run(
      `UPDATE users SET password = ? WHERE username = ?`,
      [hashedPassword, username],
      (err, result) => {
        if (err) return callback(err);
        return callback(null, result.changes);
      }
    );
  },

  // UPDATE PASSWORD (BY ID)
  updatePasswordById: (id, hashedPassword, callback) => {
    run(
      `UPDATE users SET password = ?, reset_token = NULL, reset_expire = NULL WHERE id = ?`,
      [hashedPassword, id],
      (err, result) => {
        if (err) return callback(err);
        return callback(null, result.changes);
      }
    );
  },

  // SET RESET TOKEN
  setResetToken: (username, token, expire, callback) => {
    run(
      `UPDATE users SET reset_token = ?, reset_expire = ? WHERE username = ?`,
      [token, expire, username],
      (err, result) => {
        if (err) return callback(err);
        return callback(null, result.changes);
      }
    );
  },

  // FIND USER BY RESET TOKEN
  findUserByResetToken: (token, callback) => {
    get(
      `SELECT * FROM users WHERE reset_token = ? LIMIT 1`,
      [token],
      callback
    );
  },

  // CLEAR RESET TOKEN
  clearResetToken: (username, callback) => {
    run(
      `UPDATE users SET reset_token = NULL, reset_expire = NULL WHERE username = ?`,
      [username],
      (err, result) => {
        if (err) return callback(err);
        return callback(null, result.changes);
      }
    );
  },

  // ASSIGN SUPERVISOR → STUDENT
  assignSupervisor: (supervisorId, studentId, callback) => {
    run(
      `INSERT INTO supervisor_student (supervisorId, studentId) VALUES (?, ?)`,
      [supervisorId, studentId],
      callback
    );
  },

  // GET SUPERVISOR OF A STUDENT
  getStudentSupervisor: (studentId, callback) => {
    get(
      `
      SELECT u.*
      FROM users u
      JOIN supervisor_student ss ON u.id = ss.supervisorId
      WHERE ss.studentId = ?
    `,
      [studentId],
      callback
    );
  },

  // GET ALL STUDENTS OF SUPERVISOR
  getSupervisorStudents: (supervisorId, callback) => {
    all(
      `
      SELECT u.*
      FROM users u
      JOIN supervisor_student ss ON u.id = ss.studentId
      WHERE ss.supervisorId = ?
    `,
      [supervisorId],
      callback
    );
  }
};

module.exports = userModel;
