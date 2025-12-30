import bcryptjs from "bcryptjs";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import Staff from "../models/staff.model.js";
import Student from "../models/student.model.js";
import { errorHandler } from "../utils/error.js";
import { sendEmail } from "./email.service.js";

dotenv.config();

export const changePassword = async (req, res, next) => {
  const { userType, id } = req.params;
  const { oldPassword, newPassword } = req.body;
  if (userType === "Staff") {
    const staff = await Staff.findById(id);
    const isMatch = await bcryptjs.compare(oldPassword, staff.password);
    if (!isMatch) {
      return next(errorHandler(400, "Invalid Old Password"));
    }
    const hashedPassword = await bcryptjs.hash(newPassword, 10);
    staff.password = hashedPassword;
    await staff.save();
    res.status(200).json({ message: "Password changed successfully" });
  } else if (userType === "Student") {
    const student = await Student.findById(id);
    const isMatch = await bcryptjs.compare(oldPassword, student.password);
    if (!isMatch) {
      return next(errorHandler(400, "Invalid Old Password"));
    }
    const hashedPassword = await bcryptjs.hash(newPassword.toString(), 10);
    student.password = hashedPassword;
    await student.save();
    res.status(200).json({ message: "Password changed successfully" });
  } else {
    return next(errorHandler(400, "Invalid User Type"));
  }
};

export const studentsignin = async (req, res, next) => {
  let { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  identifier = identifier.toUpperCase();
  try {
    const student = await Student.findOne({
      $or: [{ roll_no: identifier }, { register_no: identifier }],
    });

    if (!student) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcryptjs.compare(password, student.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: student._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    // Spread student properties directly into the response
    const {
      _id,
      name,
      roll_no,
      register_no,
      email,
      phone,
      parent_phone,
      departmentId,
      mentorId,
      sectionId,
      section_name,
      batchId,
      userType,
    } = student;

    res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: true,
        maxAge: 30 * 60 * 1000,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
      })
      .json({
        token,
        id: _id,
        name,
        roll_no,
        register_no,
        email,
        phone,
        parent_phone,
        departmentId,
        mentorId,
        batchId,
        sectionId,
        section_name,
        userType,
      });
  } catch (error) {
    next(error);
  }
};

export const staffsignin = async (req, res, next) => {
  try {
    let { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const staff = await Staff.findOne({ staff_id: identifier });
    if (!staff) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcryptjs.compare(password, staff.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: staff._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    const {
      _id,
      staff_name,
      staff_mail,
      staff_phone,
      staff_handle_dept,
      isClassIncharge,
      classInchargeBatchId,
      classInchargeSectionId,
      isMentor,
      isHod,
      numberOfClassesHandledAsMentor,
      mentorHandlingData,
      userType,
      isPEStaff,
      staff_role, // Include staff_role field
    } = staff;

    res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: true,
      })
      .json({
        token,
        id: identifier,
        name: staff_name,
        userId: _id,
        mail: staff_mail,
        phone: staff_phone,
        departmentId: staff_handle_dept,
        isClassIncharge,
        isMentor,
        isHod,
        classInchargeBatchId,
        classInchargeSectionId,
        numberOfClassesHandledAsMentor,
        mentorHandlingData,
        userType,
        isPEStaff,
        staff_role, // Include staff_role in response
      });
  } catch (error) {
    next(error);
  }
};

export const signout = (req, res, next) => {
  try {
    res
      .clearCookie("access_token")
      .status(200)
      .json("User has been signed out");
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  const { userType, id } = req.params;
  const {
    email,
    phone,
    portfolio_url,
    resume_url,
    linkedin_url,
    github_url,
    hackerrank_url,
    leetcode_url,
  } = req.body;
  try {
    if (userType === "Staff") {
      const staff = await Staff.findById(id);
      if (email) staff.staff_mail = email;
      if (phone) staff.staff_phone = phone;
      await staff.save();
      res.status(200).json({
        message: "Profile updated successfully",
        user: {
          email: staff.staff_mail,
          phone: staff.staff_phone,
        },
      });
    } else if (userType === "Student") {
      const student = await Student.findById({ _id: id });
      if (email) student.email = email;
      if (phone) student.phone = phone;
      if (portfolio_url) student.portfolio_url = portfolio_url;
      if (resume_url) student.resume_url = resume_url;
      if (linkedin_url) student.linkedin_url = linkedin_url;
      if (github_url) student.github_url = github_url;
      if (hackerrank_url) student.hackerrank_url = hackerrank_url;
      if (leetcode_url) student.leetcode_url = leetcode_url;
      await student.save();
      res.status(200).json({
        message: "Profile updated successfully",
        user: {
          email: student.email,
          phone: student.phone,
          portfolio_url: student.portfolio_url,
          resume_url: student.resume_url,
          linkedin_url: student.linkedin_url,
          github_url: student.github_url,
          hackerrank_url: student.hackerrank_url,
          leetcode_url: student.leetcode_url,
        },
      });
    } else {
      return next(errorHandler(400, "Invalid User Type"));
    }
  } catch (error) {
    next(error);
  }
};

// Helper function to get client IP address
const getClientIP = (req) => {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.headers["x-real-ip"] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    "Unknown"
  );
};

// Helper function to send SuperAdmin login notification
const sendSuperAdminLoginNotification = async (req, username) => {
  try {
    const clientIP = getClientIP(req);
    const userAgent = req.headers["user-agent"] || "Unknown";
    const timestamp = new Date().toISOString();
    const localTime = new Date().toLocaleString("en-US", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "long",
    });
    const referer = req.headers.referer || "Direct";
    const acceptLanguage = req.headers["accept-language"] || "Unknown";
    const acceptEncoding = req.headers["accept-encoding"] || "Unknown";
    const origin = req.headers.origin || "Unknown";
    const host = req.headers.host || "Unknown";
    const method = req.method || "Unknown";
    const url = req.originalUrl || req.url || "Unknown";

    // Create detailed email template
    const emailHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>SuperAdmin Login Alert - VCET Connect</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f5f5f5;
              margin: 0;
              padding: 20px;
            }
            .container {
              max-width: 800px;
              margin: 0 auto;
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
              color: white;
              padding: 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
              font-weight: 600;
            }
            .alert-badge {
              display: inline-block;
              background: rgba(255,255,255,0.2);
              padding: 8px 16px;
              border-radius: 20px;
              font-size: 14px;
              margin-top: 10px;
            }
            .content {
              padding: 30px;
            }
            .info-section {
              margin-bottom: 25px;
            }
            .info-section h2 {
              color: #dc2626;
              font-size: 18px;
              margin-bottom: 15px;
              padding-bottom: 8px;
              border-bottom: 2px solid #fee2e2;
            }
            .info-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
              gap: 15px;
            }
            .info-item {
              background: #f9fafb;
              padding: 12px;
              border-radius: 6px;
              border-left: 3px solid #dc2626;
            }
            .info-label {
              font-size: 12px;
              color: #6b7280;
              text-transform: uppercase;
              font-weight: 600;
              margin-bottom: 5px;
              letter-spacing: 0.5px;
            }
            .info-value {
              font-size: 14px;
              color: #111827;
              font-weight: 500;
              word-break: break-all;
            }
            .critical-info {
              background: #fef2f2;
              border: 2px solid #dc2626;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            .critical-info h3 {
              color: #dc2626;
              margin-top: 0;
              font-size: 16px;
            }
            .footer {
              background: #f9fafb;
              padding: 20px;
              text-align: center;
              border-top: 1px solid #e5e7eb;
            }
            .footer p {
              margin: 5px 0;
              color: #6b7280;
              font-size: 12px;
            }
            .timestamp {
              background: #eff6ff;
              border-left: 4px solid #2563eb;
              padding: 15px;
              border-radius: 6px;
              margin-bottom: 20px;
            }
            .timestamp-value {
              font-size: 16px;
              color: #1e40af;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>SuperAdmin Login Alert</h1>
              <div class="alert-badge">SECURITY NOTIFICATION</div>
            </div>
            <div class="content">
              <div class="critical-info">
                <h3>Critical Security Event</h3>
                <p>A SuperAdmin login has been detected on the VCET Connect system. Please review the details below and verify if this login was authorized.</p>
              </div>

              <div class="timestamp">
                <div class="info-label">Login Timestamp</div>
                <div class="timestamp-value">${localTime}</div>
                <div style="font-size: 12px; color: #6b7280; margin-top: 5px;">UTC: ${timestamp}</div>
              </div>

              <div class="info-section">
                <h2>Authentication Details</h2>
                <div class="info-grid">
                  <div class="info-item">
                    <div class="info-label">Username</div>
                    <div class="info-value">${username}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-label">Login Status</div>
                    <div class="info-value" style="color: #059669;">✓ Successful</div>
                  </div>
                  <div class="info-item">
                    <div class="info-label">Session Duration</div>
                    <div class="info-value">8 hours</div>
                  </div>
                </div>
              </div>

              <div class="info-section">
                <h2>Network & IP Information</h2>
                <div class="info-grid">
                  <div class="info-item">
                    <div class="info-label">IP Address</div>
                    <div class="info-value" style="color: #dc2626; font-family: monospace;">${clientIP}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-label">Host</div>
                    <div class="info-value">${host}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-label">Origin</div>
                    <div class="info-value">${origin}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-label">Referer</div>
                    <div class="info-value">${referer}</div>
                  </div>
                </div>
              </div>

              <div class="info-section">
                <h2>Client Information</h2>
                <div class="info-grid">
                  <div class="info-item" style="grid-column: 1 / -1;">
                    <div class="info-label">User Agent</div>
                    <div class="info-value" style="font-family: monospace; font-size: 12px;">${userAgent}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-label">Accept Language</div>
                    <div class="info-value">${acceptLanguage}</div>
                  </div>
                  <div class="info-item">
                    <div class="info-label">Accept Encoding</div>
                    <div class="info-value">${acceptEncoding}</div>
                  </div>
                </div>
              </div>

              <div class="info-section">
                <h2>Request Metadata</h2>
                <div class="info-grid">
                  <div class="info-item">
                    <div class="info-label">HTTP Method</div>
                    <div class="info-value">${method}</div>
                  </div>
                  <div class="info-item" style="grid-column: 1 / -1;">
                    <div class="info-label">Request URL</div>
                    <div class="info-value" style="font-family: monospace; font-size: 12px;">${url}</div>
                  </div>
                </div>
              </div>

              <div class="critical-info">
                <h3>Security Recommendations</h3>
                <ul style="margin: 10px 0; padding-left: 20px; color: #111827;">
                  <li>Verify this login was authorized by the SuperAdmin</li>
                  <li>Check if the IP address matches known locations</li>
                  <li>Review user agent for suspicious patterns</li>
                  <li>Monitor for any unauthorized access attempts</li>
                  <li>If suspicious, immediately revoke the session and change credentials</li>
                </ul>
              </div>
            </div>
            <div class="footer">
              <p><strong>VCET Connect Security System</strong></p>
              <p>This is an automated security notification. Please do not reply to this email.</p>
              <p>© ${new Date().getFullYear()} VCET Connect - Leave Management System</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send email to both addresses
    const recipients = [
      "vcetconnectsys@gmail.com",
      "navinkumaran2004@gmail.com",
    ];

    const emailPromises = recipients.map((email) =>
      sendEmail(
        email,
        `SuperAdmin Login Alert - ${new Date().toLocaleDateString()}`,
        emailHTML
      )
    );

    await Promise.all(emailPromises);
  } catch (error) {
    console.error("Error sending SuperAdmin login notification:", error);
    // Don't throw error - login should still succeed even if email fails
  }
};

export const superadminAuth = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    // Get superadmin credentials from environment variables
    const superadminUsername = process.env.SUPERADMIN_USERNAME;
    const superadminPassword = process.env.SUPERADMIN_PASSWORD;

    if (!superadminUsername || !superadminPassword) {
      return res.status(500).json({
        success: false,
        message: "Super admin credentials not configured",
      });
    }

    // Validate credentials
    if (username === superadminUsername && password === superadminPassword) {
      // Generate JWT token for superadmin (similar to staff/student)
      const sessionToken = jwt.sign(
        {
          type: "superadmin",
          timestamp: Date.now(),
        },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
      );

      // Send login notification email (non-blocking)
      sendSuperAdminLoginNotification(req, username).catch((err) => {
        console.error("Failed to send SuperAdmin login notification:", err);
      });

      res
        .status(200)
        .cookie("access_token", sessionToken, {
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.NODE_ENV === "production",
        })
        .json({
          token: sessionToken,
          id: "SUPERADMIN",
          name: "Super Admin",
          userId: "SUPERADMIN",
          mail: null,
          phone: null,
          departmentId: null,
          isClassIncharge: false,
          isMentor: false,
          isHod: false,
          classInchargeBatchId: null,
          classInchargeSectionId: null,
          numberOfClassesHandledAsMentor: 0,
          mentorHandlingData: [],
          userType: "SuperAdmin",
          isPEStaff: false,
          staff_role: "SuperAdmin",
        });
    } else {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
  } catch (error) {
    console.error("Superadmin auth error:", error);
    next(errorHandler(500, "Authentication failed. Please try again."));
  }
};

export const forgotPassword = async (req, res, next) => {
  const { email, regno } = req.body;
  try {
    let user = await Student.findOne({ email, register_no: regno });

    if (!user) {
      const staff = await Staff.findOne({ staff_mail: email });
      if (staff) {
        return res.status(403).json({
          message: "Unauthorized to Perform",
        });
      }
      return next(errorHandler(404, "No account found with this email"));
    }

    const tempPassword = Math.random().toString(36).slice(-8);

    const hashedPassword = await bcryptjs.hash(tempPassword, 10);

    user.password = hashedPassword;
    await user.save();

    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; border-radius: 8px;">
        <h2 style="color: #2c3e50; text-align: center; border-bottom: 2px solid #3498db; padding-bottom: 10px;">Password Reset</h2>
        <p style="color: #34495e; line-height: 1.6;">You requested a password reset for your VCET Connect account.</p>
        <p style="color: #34495e; line-height: 1.6;">Your temporary password is: <strong style="background-color: #f1f1f1; padding: 5px 10px; border-radius: 4px; color: #e74c3c;">${tempPassword}</strong></p>
        <p style="color: #34495e; line-height: 1.6;">Please use this temporary password to login and change your password immediately.</p>
        <p style="color: #e74c3c; font-weight: bold;">If you didn't request this, please contact support immediately.</p>
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #bdc3c7; color: #7f8c8d;">
          <p style="margin: 0;">Best regards,<br>VCET Connect Team</p>
        </div>
      </div>
    `;

    await sendEmail(user.email, "Password Reset - VCET Connect", emailContent);

    res.status(200).json({
      message: "A temporary password has been sent to your email",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    next(errorHandler(500, "Error resetting password. Please try again."));
  }
};
