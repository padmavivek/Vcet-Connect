import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Configure transporter with better timeout and connection settings for Render
const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD, // Use App Password, not regular password
  },
  tls: {
    rejectUnauthorized: false,
  },
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,
  socketTimeout: 10000,
  // Retry configuration
  pool: true,
  maxConnections: 1,
  maxMessages: 3,
});

// Verify transporter configuration
transporter.verify(function (error, success) {
  if (error) {
    console.log("Email transporter verification failed:", error);
  } else {
    console.log("Email transporter is ready to send messages");
  }
});

export default transporter;
