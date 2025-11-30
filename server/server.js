// server/server.js
require("dotenv").config();
console.log("express:", require.resolve("express"));
try {
  console.log("router:", require.resolve("router"));
} catch (e) {
  console.log("router module not used");
}

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const fileUpload = require("express-fileupload");

// Import routes & middlewares
const logRoutes = require("./routes/log");
const coordinatorRoutes = require("./routes/coordinator");
const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/student");
const supervisorRoutes = require("./routes/supervisor");
const { errorHandler, notFound } = require("./middlewares/errorMiddleware");
const { validateFileUpload } = require("./middlewares/uploadMiddleware");
const userRoutes = require("./routes/users");

// Ensure DB loads & creates tables
require("./models/db");

const app = express();
const PORT = process.env.PORT || 3000;

// CORS (for frontend 5501)
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// File uploads
app.use(
  fileUpload({
    createParentPath: true,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  })
);

// Serve static frontend (optional)
app.use(express.static(path.join(__dirname, "..", "client")));

// API routes
app.use("/api", authRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/coordinator", coordinatorRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/supervisor", supervisorRoutes);
app.use("/api/users", userRoutes);

// Upload route (NEW professional version)
app.post("/api/upload", validateFileUpload, (req, res, next) => {
  const file = req.files.file;

  const uploadDir = path.join(__dirname, "uploads");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

  // Prevent filename collisions: add timestamp
  const uniqueName = Date.now() + "_" + file.name;
  const uploadPath = path.join(uploadDir, uniqueName);

  file.mv(uploadPath, (err) => {
    if (err) return next(err);

    // Return URL (front-end will use this)
    const fileUrl = `/uploads/${uniqueName}`;

    res.json({
      message: "File uploaded successfully",
      fileUrl,
      fileName: file.name,
      size: file.size
    });
  });
});


// Error middlewares
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
