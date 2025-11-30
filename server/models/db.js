// server/models/db.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const dbPath = process.env.DB_PATH || path.join(__dirname, "../database.sqlite");

// Ensure directory exists
const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

// Connect to SQLite
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("❌ Database connection error:", err.message);
  else console.log("✅ Connected to SQLite database:", dbPath);
});

// Helper functions
const run = (sql, params = [], callback) => {
  return db.run(sql, params, function (err) {
    if (typeof callback === "function")
      callback(err, { lastID: this.lastID, changes: this.changes });
  });
};
const get = (sql, params = [], callback) => db.get(sql, params, callback);
const all = (sql, params = [], callback) => db.all(sql, params, callback);

// Create ALL tables (single source of truth)
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT CHECK(role IN ('student', 'supervisor', 'coordinator')),
      reset_token TEXT,
      reset_expire INTEGER
    )
  `);

  // Supervisor–Student linking
  db.run(`
    CREATE TABLE IF NOT EXISTS supervisor_student (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supervisorId INTEGER,
      studentId INTEGER,
      FOREIGN KEY(supervisorId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(studentId) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(supervisorId, studentId)
    )
  `);

  // LOGS table (final structure)
  db.run(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId INTEGER,
      title TEXT,
      content TEXT,
      date TEXT,
      status TEXT DEFAULT 'Pending',
      FOREIGN KEY(studentId) REFERENCES users(id) ON DELETE CASCADE
    )
  `);


  // FEEDBACK table
  db.run(`
    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      logId INTEGER,
      supervisorId INTEGER,
      content TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(logId) REFERENCES logs(id) ON DELETE CASCADE,
      FOREIGN KEY(supervisorId) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // DOCUMENTS table
  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId INTEGER,
      fileName TEXT,
      fileUrl TEXT,
      uploadDate TEXT DEFAULT CURRENT_TIMESTAMP,
      fileType TEXT,
      size INTEGER,
      FOREIGN KEY(studentId) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Indexes
  db.run(`CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_logs_status ON logs(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_logs_studentId ON logs(studentId)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_feedback_logId ON feedback(logId)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_documents_studentId ON documents(studentId)`);

  console.log("📌 All database tables ensured successfully.");
});

module.exports = { db, run, get, all };
