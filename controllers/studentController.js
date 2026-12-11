
const Student = require("../models/Student");

// Get logged-in student's own profile
const getMyProfile = async (req, res) => {
  try {
    // Find student using ID from JWT token
    const student = await Student.findById(req.user.id).select(
      "name email course profileImage role createdAt"
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      student,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};


const cloudinary = require("../config/cloudinary");

const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image",
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "student-profiles",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    const student = await Student.findByIdAndUpdate(
      req.user.id,
      { profileImage: uploadResult.secure_url },
      { new: true }
    ).select("name email course profileImage role");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile image uploaded successfully",
      student,
    });
  } catch (error) {
    console.error("Image upload error:", error.message);

    res.status(500).json({
      success: false,
      message: "Profile image upload failed",
    });
  }
};


module.exports = {
  getMyProfile,
  uploadProfileImage
};
