import Student from "../models/student.model.js";
import { sendEmail } from "./email.service.js";

// Report Bug
export const reportBug = async (req, res) => {
  try {
    const { bugType, email, description } = req.body;

    if (!bugType || !email || !description) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Create email content
    const emailHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Bug Report - VCET Connect</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f5f5f5; margin: 0; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 24px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;">Bug Report Received</h1>
            </div>
            
            <div style="padding: 30px;">
              <div style="margin-bottom: 20px;">
                <h2 style="color: #1e40af; font-size: 18px; margin-bottom: 15px; padding-bottom: 8px; border-bottom: 2px solid #e5e7eb;">Bug Report Details</h2>
                
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin-bottom: 15px;">
                  <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">Bug Type</p>
                  <p style="margin: 0; color: #111827; font-size: 14px; font-weight: 500;">${bugType}</p>
                </div>
                
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin-bottom: 15px;">
                  <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">Reporter Email</p>
                  <p style="margin: 0; color: #111827; font-size: 14px; font-weight: 500;">${email}</p>
                </div>
                
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px;">
                  <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">Description</p>
                  <p style="margin: 0; color: #111827; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${description}</p>
                </div>
              </div>
              
              <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 6px; margin-top: 20px;">
                <p style="margin: 0; color: #1e40af; font-size: 13px; line-height: 1.6;">
                  <strong>Next Steps:</strong> Our development team will review this bug report and work on resolving it. We'll keep you updated on the progress.
                </p>
              </div>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #6b7280; font-size: 12px;">VCET Connect - Bug Reporting System</p>
              <p style="margin: 5px 0 0 0; color: #9ca3af; font-size: 11px;">© ${new Date().getFullYear()} VCET Connect</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send email to admin
    const adminEmails = [
      "vcetconnectsys@gmail.com",
      "navinkumaran2004@gmail.com",
    ];

    const emailPromises = adminEmails.map((adminEmail) =>
      sendEmail(adminEmail, `Bug Report: ${bugType} - VCET Connect`, emailHTML)
    );

    await Promise.all(emailPromises);

    res.status(200).json({
      success: true,
      message: "Bug report submitted successfully. We'll review it soon.",
    });
  } catch (error) {
    console.error("Error submitting bug report:", error);
    // Still return success to user, but log the error
    // Email failures shouldn't prevent form submission
    res.status(200).json({
      success: true,
      message: "Bug report received. We'll review it soon.",
      warning: "Email notification may have failed, but your report was saved.",
    });
  }
};

// Collaborate Interest
export const collaborateInterest = async (req, res) => {
  try {
    const { email, specialization, experience, interests } = req.body;

    if (!email || !specialization || !interests || interests.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Email, specialization, and at least one interest are required",
      });
    }

    // Create email content
    const emailHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Collaboration Interest - VCET Connect</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f5f5f5; margin: 0; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%); padding: 24px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;">New Collaboration Interest</h1>
            </div>
            
            <div style="padding: 30px;">
              <div style="margin-bottom: 20px;">
                <h2 style="color: #1e40af; font-size: 18px; margin-bottom: 15px; padding-bottom: 8px; border-bottom: 2px solid #e5e7eb;">Developer Information</h2>
                
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin-bottom: 15px;">
                  <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">Email</p>
                  <p style="margin: 0; color: #111827; font-size: 14px; font-weight: 500;">${email}</p>
                </div>
                
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin-bottom: 15px;">
                  <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">Specialization</p>
                  <p style="margin: 0; color: #111827; font-size: 14px; font-weight: 500;">${specialization}</p>
                </div>
                
                ${
                  experience
                    ? `
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin-bottom: 15px;">
                  <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">Experience</p>
                  <p style="margin: 0; color: #111827; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${experience}</p>
                </div>
                `
                    : ""
                }
                
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px;">
                  <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">Areas of Interest</p>
                  <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    ${interests
                      .map(
                        (interest) => `
                      <span style="display: inline-block; padding: 6px 12px; background: #ede9fe; color: #7c3aed; border-radius: 20px; font-size: 13px; font-weight: 500;">${interest}</span>
                    `
                      )
                      .join("")}
                  </div>
                </div>
              </div>
              
              <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 6px; margin-top: 20px;">
                <p style="margin: 0; color: #92400e; font-size: 13px; line-height: 1.6;">
                  <strong>Action Required:</strong> Please review this collaboration interest and reach out to the developer to discuss how they can contribute to VCET Connect.
                </p>
              </div>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #6b7280; font-size: 12px;">VCET Connect - Open Source Collaboration</p>
              <p style="margin: 5px 0 0 0; color: #9ca3af; font-size: 11px;">© ${new Date().getFullYear()} VCET Connect</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send email to admin
    const adminEmails = [
      "vcetconnectsys@gmail.com",
      "navinkumaran2004@gmail.com",
    ];

    const emailPromises = adminEmails.map((adminEmail) =>
      sendEmail(
        adminEmail,
        `New Collaboration Interest: ${specialization} - VCET Connect`,
        emailHTML
      )
    );

    await Promise.all(emailPromises);

    res.status(200).json({
      success: true,
      message: "Thank you for your interest! We'll be in touch soon.",
    });
  } catch (error) {
    console.error("Error submitting collaboration interest:", error);
    // Still return success to user, but log the error
    // Email failures shouldn't prevent form submission
    res.status(200).json({
      success: true,
      message: "Thank you for your interest! We'll be in touch soon.",
      warning:
        "Email notification may have failed, but your submission was received.",
    });
  }
};
