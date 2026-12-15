# Secure User Account & Password Recovery System

## Project Overview
A secure student account management system built using Node.js, Express.js, MongoDB, Mongoose, Multer, Cloudinary, Nodemailer, bcrypt, and JWT.

## Features
- Student registration
- Secure password hashing using bcrypt
- Profile image upload using Cloudinary
- Email verification with token expiry
- Login with JWT authentication
- Forgot password functionality
- Password reset using secure tokens
- Password validation
- Image type and size validation
- Protection against reset token reuse
- Prevention of login before email verification

## Technologies
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Multer
- Cloudinary
- Nodemailer
- bcrypt
- JSON Web Token
- Postman

## Installation

1. Clone or download the project.
2. Install dependencies:

   `npm install`

3. Create a `.env` file using `.env.example`.
4. Add your own MongoDB, JWT, Cloudinary, and Gmail credentials.
5. Start the server:

   `npm run dev`

Server URL: `http://localhost:5000`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register student |
| GET | /api/auth/verify/:token | Verify email |
| POST | /api/auth/login | Student login |
| POST | /api/auth/forgot-password | Request password reset |
| POST | /api/auth/reset-password/:token | Reset password |

## Security
Passwords are hashed before saving. Verification and password reset tokens are hashed before database storage and expire after 15 minutes.

## Testing
API endpoints and success/failure scenarios were tested using Postman.

## Author
Student Assignment – Secure User Account & Password Recovery System
