
# Student Profile & Secure Account Management System

A secure backend REST API built using Node.js, Express.js, MongoDB, and Mongoose.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcrypt
- JSON Web Token (JWT)
- Multer
- Cloudinary
- Nodemailer
- Helmet
- CORS
- Express Rate Limit
- Express Validator

## Features

- Student registration and login
- Password hashing using bcrypt
- JWT authentication (15-minute expiry)
- Student profile retrieval
- Profile image upload using Cloudinary
- Admin role-based access control
- View all students
- Delete student accounts
- Welcome email after registration
- Login rate limiting
- Request validation
- Secure HTTP headers using Helmet

## Installation

Clone or download this project.

Install dependencies:

```bash
npm install
```

Create a `.env` file in the root folder and configure:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=15m

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

ADMIN_NAME=Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password

EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```

Never upload your real `.env` file or credentials to GitHub.

## Create Admin Account

Run:

```bash
node scripts/createAdmin.js
```

## Start Development Server

```bash
npm run dev
```

Server URL:

http://localhost:5000

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/student/profile | Student/Admin |
| PATCH | /api/student/profile-image | Student/Admin |
| GET | /api/admin/students | Admin |
| DELETE | /api/admin/students/:id | Admin |

## Security

- Passwords are hashed using bcrypt.
- JWT tokens expire after 15 minutes.
- Login is limited to 5 attempts per 15 minutes.
- Profile images are limited to 2 MB.
- Only JPG, JPEG, and PNG images are accepted.
- Admin routes require admin authorization.
- Helmet and CORS are enabled.

## Testing

API endpoints were tested using Postman, including registration, login, validation, authentication, authorization, image uploads, duplicate registration, and rate limiting.
