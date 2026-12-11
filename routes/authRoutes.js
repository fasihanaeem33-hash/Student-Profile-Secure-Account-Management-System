
const express = require("express");
const router = express.Router();

const {
  registerStudent,
  loginStudent,
} = require("../controllers/authController");

const {
  registerValidation,
  loginValidation,
  validateRequest,
} = require("../middleware/validationMiddleware");

const loginLimiter = require("../middleware/loginLimiter");

// Student registration
router.post(
  "/register",
  registerValidation,
  validateRequest,
  registerStudent
);

// Student login with validation and rate limiting
router.post(
  "/login",
  loginLimiter,
  loginValidation,
  validateRequest,
  loginStudent
);

module.exports = router;
