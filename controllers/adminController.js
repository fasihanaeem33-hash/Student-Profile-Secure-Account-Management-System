
const Student = require("../models/Student");

// Get all registered students
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .select("name email course profileImage role createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Get students error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch students",
    });
  }
};

// Delete a student
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (student.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be deleted through this route",
      });
    }

    await Student.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error("Delete student error:", error.message);

    res.status(400).json({
      success: false,
      message: "Invalid student ID or deletion failed",
    });
  }
};

module.exports = {
  getAllStudents,
  deleteStudent,
};
