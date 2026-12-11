
const Student = require("../models/Student");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendWelcomeEmail = require("../config/mailer");

// ==========================================
// REGISTER A NEW STUDENT
// ==========================================

const registerStudent = async (req, res) => {
  try {
    const { name, email, password, course } = req.body;

    // Check if email already exists
    const existingStudent = await Student.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create student
    // New registrations are always students
    const student = await Student.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      course,
      role: "student",
    });

    // Send welcome email
    // Email failure should not cancel registration
    try {
      await sendWelcomeEmail(student.name, student.email);

      console.log("Welcome email sent successfully!");
    } catch (emailError) {
      console.error(
        "Welcome email failed:",
        emailError.message
      );
    }

    // Send response without password
    res.status(201).json({
      success: true,
      message: "Student registered successfully",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        course: student.course,
        profileImage: student.profileImage,
        role: student.role,
      },
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    // Handle duplicate email errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};


// ==========================================
// STUDENT LOGIN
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

    // Compare entered password with hashed password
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

    // Generate JWT token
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

    // Send login response
    res.status(200).json({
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
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
  registerStudent,
  loginStudent,
};
