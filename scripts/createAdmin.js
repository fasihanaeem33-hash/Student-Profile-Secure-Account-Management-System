
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Student = require("../models/Student");
const connectDB = require("../config/db");

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Admin credentials are missing from .env");
    }

    await connectDB();

    const email = ADMIN_EMAIL.toLowerCase().trim();
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    let admin = await Student.findOne({ email });

    if (admin) {
      admin.name = ADMIN_NAME;
      admin.password = hashedPassword;
      admin.course = "Administration";
      admin.role = "admin";

      await admin.save();

      console.log("Existing account updated to admin successfully!");
    } else {
      await Student.create({
        name: ADMIN_NAME,
        email,
        password: hashedPassword,
        course: "Administration",
        role: "admin",
      });

      console.log("Admin account created successfully!");
    }
  } catch (error) {
    console.error("Admin setup failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
