
const express = require("express");
const router = express.Router();

const {
  registerStudent,
  verifyEmail,
  loginStudent,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

const {
  registerValidation,
  loginValidation,
  validateRequest,
} = require("../middleware/validationMiddleware");

const loginLimiter = require("../middleware/loginLimiter");
const upload = require("../middleware/uploadMiddleware");

// Register student with profile picture
router.post(
  "/register",
  upload.single("profileImage"),
  registerValidation,
  validateRequest,
  registerStudent
);

// Verify email
router.get("/verify/:token", verifyEmail);

// Student login
router.post(
  "/login",
  loginLimiter,
  loginValidation,
  validateRequest,
  loginStudent
);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Reset password
router.post("/reset-password/:token", resetPassword);

module.exports = router;
