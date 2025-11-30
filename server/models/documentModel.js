// server/models/documentModel.js
const fs = require("fs");
const path = require("path");
const { run, get, all } = require("./db");

const UPLOAD_DIR = path.join(__dirname, "../uploads");

const documentModel = {
  // Upload record to DB
  uploadDocument: (studentId, fileName, fileUrl, fileType, size, callback) => {
    run(
      `INSERT INTO documents (studentId, fileName, fileUrl, fileType, size)
       VALUES (?, ?, ?, ?, ?)`,
      [studentId, fileName, fileUrl, fileType, size],
      callback
    );
  },

  // Get by student
  getStudentDocuments: (studentId, callback) => {
    all(
      `SELECT * FROM documents
       WHERE studentId = ?
       ORDER BY uploadDate DESC`,
      [studentId],
      callback
    );
  },

  // Get single document detail
  getDocumentById: (id, callback) => {
    get(`SELECT * FROM documents WHERE id = ?`, [id], callback);
  },

  // Delete document (file + database)
  deleteDocument: (id, callback) => {
    get(`SELECT fileUrl FROM documents WHERE id = ?`, [id], (err, doc) => {
      if (err) return callback(err);
      if (!doc) return callback(new Error("Document not found"));

      const fullPath = path.join(UPLOAD_DIR, path.basename(doc.fileUrl));

      // Remove file if exists
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }

      // Remove DB row
      run(`DELETE FROM documents WHERE id = ?`, [id], callback);
    });
  }
};

module.exports = documentModel;
