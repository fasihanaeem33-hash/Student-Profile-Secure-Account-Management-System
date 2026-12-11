
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  getMyProfile,
  uploadProfileImage,
} = require("../controllers/studentController");

// Get logged-in student's profile
router.get("/profile", protect, getMyProfile);

// Upload or update profile image
router.patch(
  "/profile-image",
  protect,
  upload.single("profileImage"),
  uploadProfileImage
);

module.exports = router;
