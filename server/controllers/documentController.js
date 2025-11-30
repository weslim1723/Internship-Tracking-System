// server/controllers/documentController.js
const fs = require("fs");
const path = require("path");
const { db, run, get, all } = require("../models/db");
const documentModel = require("../models/documentModel");

const UPLOAD_DIR = path.join(__dirname, "../uploads");

// Upload a document (student)
exports.uploadDocument = (req, res, next) => {
  try {
    const { id: studentId, role } = req.user;
    if (role !== "student") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }

    // validate file present (validateFileUpload middleware should also run)
    if (!req.files || !req.files.file) {
      const err = new Error("No file uploaded");
      err.statusCode = 400;
      return next(err);
    }

    const file = req.files.file;

    // Ensure upload directory exists
    if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

    // Create unique filename
    const uniqueName = `${Date.now()}_${file.name}`;
    const savePath = path.join(UPLOAD_DIR, uniqueName);

    file.mv(savePath, (err) => {
      if (err) return next(err);

      // fileUrl returned to frontend should be relative to static server mount, e.g. /uploads/...
      const fileUrl = `/uploads/${uniqueName}`;

      // persist record
      documentModel.uploadDocument(studentId, file.name, fileUrl, file.mimetype, file.size, (dbErr, result) => {
        if (dbErr) {
          // attempt to remove saved file on DB error
          if (fs.existsSync(savePath)) fs.unlinkSync(savePath);
          return next(dbErr);
        }

        return res.status(201).json({
          message: "File uploaded",
          file: {
            id: result.lastID,
            fileName: file.name,
            fileUrl,
            fileType: file.mimetype,
            size: file.size
          }
        });
      });
    });
  } catch (err) {
    next(err);
  }
};

// List all documents for student (student role)
exports.getStudentDocuments = (req, res, next) => {
  try {
    const { id: studentId, role } = req.user;
    if (role !== "student") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }

    documentModel.getStudentDocuments(studentId, (err, rows) => {
      if (err) return next(err);
      res.json(rows || []);
    });
  } catch (err) {
    next(err);
  }
};

// Delete a document (student)
exports.deleteDocument = (req, res, next) => {
  try {
    const { id: studentId, role } = req.user;
    const docId = Number(req.params.id);

    if (role !== "student") {
      const err = new Error("Access denied");
      err.statusCode = 403;
      return next(err);
    }
    if (!docId) {
      const err = new Error("Invalid document id");
      err.statusCode = 400;
      return next(err);
    }

    // ensure ownership then delete
    get(`SELECT * FROM documents WHERE id = ? AND studentId = ?`, [docId, studentId], (err, doc) => {
      if (err) return next(err);
      if (!doc) {
        const e = new Error("Document not found or not owned by you");
        e.statusCode = 404;
        return next(e);
      }

      documentModel.deleteDocument(docId, (delErr) => {
        if (delErr) return next(delErr);
        res.json({ message: "Document deleted successfully" });
      });
    });
  } catch (err) {
    next(err);
  }
};
