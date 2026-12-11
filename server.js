const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const app = express();


// Connect MongoDB
connectDB();

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:3000",
  })
);

// Read JSON data
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);
// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student Management API is running",
  });
});

// Handle image upload and other errors
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        message: "Image size must not exceed 2MB",
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  // Unsupported image format
  if (err.message === "Only JPG, JPEG, and PNG images are allowed.") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  console.error("Server error:", err.message);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
