
const Student = require("../models/Student");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const cloudinary = require("../config/cloudinary");

const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require("../config/mailer");

// ==========================================
// HELPER: GENERATE SECURE TOKEN
// ==========================================

const generateToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// ==========================================
// HELPER: HASH TOKEN USING SHA-256
// ==========================================

const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

// ==========================================
// HELPER: UPLOAD IMAGE TO CLOUDINARY
// ==========================================

const uploadImage = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "student_profiles",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
};

// ==========================================
// TASK 1: REGISTER STUDENT
// ==========================================

const registerStudent = async (req, res) => {
  let uploadedImage;
  let createdStudent;

  try {
    const { name, email, password, course } = req.body;

    // Check profile picture
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Profile image is required",
      });
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Check duplicate email
    const existingStudent = await Student.findOne({
      email: normalizedEmail,
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Upload image to Cloudinary
    uploadedImage = await uploadImage(req.file.buffer);

    // Generate verification token
    const verificationToken = generateToken();

    // Store only hashed token in MongoDB
    const hashedVerificationToken = hashToken(verificationToken);

    // Set 15-minute expiry
    const verificationTokenExpiry = new Date(
      Date.now() + 15 * 60 * 1000
    );

    // Create unverified student
    createdStudent = await Student.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      course: course?.trim() || "Not specified",
      profileImage: uploadedImage.secure_url,
      role: "student",
      isVerified: false,
      verificationToken: hashedVerificationToken,
      verificationTokenExpiry,
    });

    // Send verification email
    try {
      await sendVerificationEmail(
        createdStudent.name,
        createdStudent.email,
        verificationToken
      );
    } catch (emailError) {
      console.error("Verification email error:", emailError.message);

      // Remove incomplete registration if email fails
      await Student.deleteOne({ _id: createdStudent._id });
      createdStudent = null;

      if (uploadedImage?.public_id) {
      await cloudinary.uploader.destroy(uploadedImage.public_id);
    }

      return res.status(500).json({
        success: false,
        message: "Could not send verification email. Please register again.",
      });
    }

    // Registration response
    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      student: {
        id: createdStudent._id,
        name: createdStudent.name,
        email: createdStudent.email,
        course: createdStudent.course,
        profileImage: createdStudent.profileImage,
        isVerified: createdStudent.isVerified,
      },
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    // Remove uploaded image if registration failed
    if (uploadedImage?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.public_id);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError.message);
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

// ==========================================
// TASK 2: VERIFY EMAIL
// ==========================================

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is required",
      });
    }

    // Hash received token
    const hashedToken = hashToken(token);

    // Find student with valid token and expiry
    const student = await Student.findOne({
      verificationToken: hashedToken,
      verificationTokenExpiry: { $gt: new Date() },
      isVerified: false,
    }).select("+verificationToken +verificationTokenExpiry");

    if (!student) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification token",
      });
    }

    // Verify email
    student.isVerified = true;

    // Clear token fields
    student.verificationToken = undefined;
    student.verificationTokenExpiry = undefined;

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });

  } catch (error) {
    console.error("Email verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Email verification failed",
    });
  }
};

// ==========================================
// TASK 3: STUDENT LOGIN
// ==========================================

const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find student and include hidden password
    const student = await Student.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!student) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      student.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Reject unverified account
    if (!student.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: student._id,
        role: student.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        course: student.course,
        profileImage: student.profileImage,
        role: student.role,
        isVerified: student.isVerified,
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// ==========================================
// TASK 3: FORGOT PASSWORD
// ==========================================

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const genericResponse = {
      success: true,
      message: "If the email is registered, a password reset email will be sent.",
    };

    if (!email || typeof email !== "string") {
      return res.status(200).json(genericResponse);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find verified student
    const student = await Student.findOne({
      email: normalizedEmail,
      isVerified: true,
    });

    // Same response for unknown and unverified accounts
    if (!student) {
      return res.status(200).json(genericResponse);
    }

    // Generate reset token
    const resetToken = generateToken();

    // Store SHA-256 hash
    student.resetPasswordToken = hashToken(resetToken);

    // Set 15-minute expiry
    student.resetPasswordExpiry = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await student.save();

    // Send reset email
    try {
      await sendPasswordResetEmail(
        student.name,
        student.email,
        resetToken
      );
    } catch (emailError) {
      console.error("Password reset email error:", emailError.message);
    }

    return res.status(200).json(genericResponse);

  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(200).json({
      success: true,
      message: "If the email is registered, a password reset email will be sent.",
    });
  }
};

// ==========================================
// TASK 4: RESET PASSWORD
// ==========================================

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    // Validate new password
    if (
      !newPassword ||
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Reset token is required",
      });
    }

    // Hash received token
    const hashedToken = hashToken(token);

    // Find student with valid reset token
    const student = await Student.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { $gt: new Date() },
      isVerified: true,
    }).select("+resetPasswordToken +resetPasswordExpiry");

    if (!student) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    student.password = hashedPassword;

    // Clear reset token fields
    student.resetPasswordToken = undefined;
    student.resetPasswordExpiry = undefined;

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });

  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Password reset failed",
    });
  }
};

// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================

module.exports = {
  registerStudent,
  verifyEmail,
  loginStudent,
  forgotPassword,
  resetPassword,
};
