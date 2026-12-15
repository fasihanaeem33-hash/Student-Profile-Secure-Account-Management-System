
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ==========================================
// EMAIL VERIFICATION
// ==========================================

const sendVerificationEmail = async (studentName, studentEmail, token) => {
  const verificationLink = `http://localhost:${process.env.PORT || 5000}/api/auth/verify/${token}`;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: studentEmail,
    subject: "Verify Your Student Account",
    html: `
      <h2>Hello ${studentName}!</h2>
      <p>Thank you for registering.</p>
      <p>Please click the button below to verify your email address.</p>
      <a href="${verificationLink}"
         style="background:#2563eb;color:white;padding:12px 20px;text-decoration:none;border-radius:5px;">
         Verify Email
      </a>
      <p>This verification link expires in 15 minutes.</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// ==========================================
// PASSWORD RESET EMAIL
// ==========================================

const sendPasswordResetEmail = async (studentName, studentEmail, token) => {
  const resetLink = `http://localhost:${process.env.PORT || 5000}/api/auth/reset-password/${token}`;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: studentEmail,
    subject: "Reset Your Student Account Password",
    html: `
      <h2>Hello ${studentName}!</h2>
      <p>We received a request to reset your password.</p>
      <p>Your password reset token is:</p>
      <p><strong>${token}</strong></p>
      <p>Submit this token with your new password using Postman.</p>
      <p>This token expires in 15 minutes.</p>
      <p>If you did not request this, please ignore this email.</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// ==========================================
// OLD WELCOME EMAIL (OPTIONAL)
// ==========================================

const sendWelcomeEmail = async (studentName, studentEmail) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: studentEmail,
    subject: "Welcome to Student Management System!",
    html: `
      <h2>Welcome, ${studentName}!</h2>
      <p>Your student account has been created successfully.</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
};
