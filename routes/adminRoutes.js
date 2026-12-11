
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getAllStudents,
  deleteStudent,
} = require("../controllers/adminController");

// Get all students (Admin only)
router.get(
  "/students",
  protect,
  authorizeRoles("admin"),
  getAllStudents
);

// Delete a student (Admin only)
router.delete(
  "/students/:id",
  protect,
  authorizeRoles("admin"),
  deleteStudent
);

module.exports = router;
