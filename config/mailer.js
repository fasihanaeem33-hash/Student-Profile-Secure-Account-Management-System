
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendWelcomeEmail = async (studentName, studentEmail) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: studentEmail,
    subject: "Welcome to Student Management System!",
    html: `
      <h2>Welcome, ${studentName}!</h2>
      <p>Your student account has been created successfully.</p>
      <p>You can now log in to the Student Management System.</p>
      <p>Thank you for registering!</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = sendWelcomeEmail;
