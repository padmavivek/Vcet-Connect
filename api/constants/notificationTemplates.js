// Notification Types
export const NOTIFICATION_TYPES = {
  PROFILE_UPDATE_REMINDER: "PROFILE_UPDATE_REMINDER",
  DASHBOARD_FEEDBACK: "DASHBOARD_FEEDBACK",
  GENERAL_ANNOUNCEMENT: "GENERAL_ANNOUNCEMENT",
  LEAVE_STATUS: "LEAVE_STATUS",
  ACADEMIC_UPDATE: "ACADEMIC_UPDATE",
  ONBOARDING_WELCOME: "ONBOARDING_WELCOME",
};

// Email Templates
export const EMAIL_TEMPLATES = {
  [NOTIFICATION_TYPES.PROFILE_UPDATE_REMINDER]: {
    subject: "Complete Your Professional Profile",
    template: (studentName) => ({
      subject:
        "Action Required: Complete Your Professional Profile on VCET Connect",
      text: `Dear ${studentName},

We hope you're having a great academic journey at VCET! We noticed your professional profile on VCET Connect needs some important updates. A complete profile is crucial for your academic progress and future career opportunities.

Required Profile Updates:
- LinkedIn Profile - Connect with professionals and showcase your experience
- GitHub Account - Display your coding projects and contributions  
- LeetCode/HackerRank - Demonstrate your problem-solving skills
- Portfolio Website - Highlight your achievements and projects
- Updated Resume - Keep your professional document current

Having these profiles will help you:
- Track your skill development
- Showcase your academic projects

Please log in to VCET Connect and complete your profile. Use your Register Number as the password. If you need to reset your password, use the "Forgot Password" option on the login page.

Need help? Contact our support team at navinkumaranoh@gmail.com (Temporary Mail In Development)

Best regards,
VCET COONNECT Team`,
      html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #1a56db; margin-bottom: 20px;">Complete Your Professional Profile on VCET Connect</h2>
        
        <p style="color: #374151; line-height: 1.5;">Dear ${studentName},</p>
        
        <p style="color: #374151; line-height: 1.5;">We hope you're having a great academic journey at VCET! We noticed your professional profile on VCET Connect needs some important updates.</p>

        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1e40af; margin: 0 0 15px 0;">Why Complete Your Profile?</h3>
          <ul style="color: #4b5563; margin: 0; padding-left: 20px;">
            <li>Better tracking of your skill development</li>
            <li>Showcase your academic achievements</li>
          </ul>
        </div>

        <div style="background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1e40af; margin: 0 0 15px 0;">Required Profile Updates:</h3>
          <ul style="color: #4b5563; margin: 0; padding-left: 20px;">
            <li style="margin-bottom: 8px;">📊 LinkedIn Profile</li>
            <li style="margin-bottom: 8px;">💻 GitHub Account</li>
            <li style="margin-bottom: 8px;">🏆 LeetCode/HackerRank Profiles</li>
            <li style="margin-bottom: 8px;">🌐 Portfolio Website</li>
            <li style="margin-bottom: 8px;">📄 Updated Resume</li>
          </ul>
        </div>

        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1e40af; margin: 0 0 15px 0;">How to Update:</h3>
          <ol style="color: #4b5563; margin: 0; padding-left: 20px;">
            <li>Log in to <a href="https://vcet-connect.onrender.com/" style="color: #2563eb;">VCET Connect</a></li>
            <li>Navigate to your Profile section</li>
            <li>Fill in all required fields</li>
            <li>Save your changes</li>
          </ol>
        </div>

        <div style="margin-top: 20px; padding: 15px; background-color: #f3f4f6; border-radius: 8px;">
          <p style="margin: 0; color: #4b5563;">Need help? Contact our support team:<br>
          <a href="mailto:navinkumaranoh@gmail.com" style="color: #2563eb;">navinkumaranoh@gmail.com (Temporary Mail In Development)</a></p>
        </div>

        <div style="margin-top: 20px; color: #4b5563;">
          <p style="margin: 0;">Best regards,<br>VCET CONNECT Team</p>
        </div>
      </div>`,
    }),
  },
  [NOTIFICATION_TYPES.ONBOARDING_WELCOME]: {
    subject: "Welcome to VCET Connect - Your Academic Journey Begins Here!",
    template: (studentName) => ({
      subject: "Welcome to VCET Connect - Your Academic Journey Begins Here!",
      text: `Dear ${studentName},

Welcome to VCET Connect! We're excited to have you join our platform designed to enhance your academic journey at Velammal College of Engineering and Technology.

Here's what you can do on VCET Connect:

1. Apply Leave
   - Submit leave applications online
   - Track application status
   - View attendance records

2. Apply OD
   - Submit On Duty applications
   - Track OD request status
   - Manage your attendance

3. Track Defaulter Tasks
   - View defaulter records
   - Monitor attendance compliance
   - Stay updated on academic requirements

4. Professional Profile
   - Create your professional portfolio
   - Link your coding profiles (LeetCode, GitHub, HackerRank)
   - Showcase your projects and achievements

Getting Started:
1. Complete your profile setup
2. Add your professional links
3. Explore the dashboard features

Need Help?
If you have any questions or need assistance, please reach out to your class advisor or mentor.

Best regards,
VCET Connect Team`,
      html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(to right, #1a56db, #3b82f6); padding: 30px 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Welcome to VCET Connect!</h1>
          <p style="color: #e5e7eb; margin-top: 10px;">Your Academic Journey Begins Here</p>
        </div>
        
        <div style="padding: 30px; background: white; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <p style="color: #374151; line-height: 1.6;">Dear ${studentName},</p>
          
          <p style="color: #374151; line-height: 1.6;">We're excited to have you join our platform designed to enhance your academic journey at Velammal College of Engineering and Technology.</p>
          
          <div style="margin: 25px 0;">
            <h2 style="color: #1a56db; font-size: 18px; margin-bottom: 15px;">Here's what you can do on VCET Connect:</h2>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-bottom: 15px;">
              <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">Apply Leave</h3>
              <ul style="margin: 0; padding-left: 20px; color: #4b5563; line-height: 1.8;">
                <li>Submit leave applications online</li>
                <li>Track application status</li>
                <li>View attendance records</li>
              </ul>
            </div>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-bottom: 15px;">
              <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">Apply OD</h3>
              <ul style="margin: 0; padding-left: 20px; color: #4b5563; line-height: 1.8;">
                <li>Submit On Duty applications</li>
                <li>Track OD request status</li>
                <li>Manage your attendance</li>
              </ul>
            </div>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-bottom: 15px;">
              <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">Track Defaulter Tasks</h3>
              <ul style="margin: 0; padding-left: 20px; color: #4b5563; line-height: 1.8;">
                <li>View defaulter records</li>
                <li>Monitor attendance compliance</li>
                <li>Stay updated on academic requirements</li>
              </ul>
            </div>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
              <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">Professional Profile</h3>
              <ul style="margin: 0; padding-left: 20px; color: #4b5563; line-height: 1.8;">
                <li>Create your professional portfolio</li>
                <li>Link your coding profiles (LeetCode, GitHub, HackerRank)</li>
                <li>Showcase your projects and achievements</li>
              </ul>
            </div>
          </div>
          
          <div style="margin: 25px 0; padding: 20px; background: #dbeafe; border-radius: 8px;">
            <h3 style="color: #1e40af; margin: 0 0 15px 0; font-size: 16px; font-weight: 600;">Getting Started:</h3>
            <ol style="margin: 0; padding-left: 20px; color: #4b5563; line-height: 1.8;">
              <li>Complete your profile setup</li>
              <li>Add your professional links</li>
              <li>Explore the dashboard features</li>
            </ol>
          </div>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-top: 25px;">
            <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">Need Help?</h3>
            <p style="margin: 0; color: #4b5563; line-height: 1.6;">If you have any questions or need assistance, please reach out to your class advisor or mentor.</p>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0; color: #6b7280; line-height: 1.6;">Best regards,<br>VCET Connect Team</p>
          </div>
        </div>
      </div>`,
    }),
  },
};

// Template generator for mentor messages (important but professional)
export const generateMentorMessageTemplate = (title, message) => ({
  subject: title,
  text: `\n\n${message}\n\nBest regards,\nYour Mentor\nVCET Connect`,
  html: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <div style="background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
      <!-- Header with Important Badge -->
      <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 22px; font-weight: 600;">Message from Your Mentor</h1>
      </div>
      
      <!-- Content Area -->
      <div style="padding: 32px;">
        <!-- Title Section -->
        <div style="margin-bottom: 24px;">
          <h2 style="color: #1e40af; margin: 0 0 8px 0; font-size: 20px; font-weight: 600; line-height: 1.4;">${title}</h2>
          <div style="width: 60px; height: 3px; background: linear-gradient(90deg, #3b82f6, #60a5fa); border-radius: 2px;"></div>
        </div>
        
        <!-- Message Content -->
        <div style="background: #f8fafc; border-left: 4px solid #3b82f6; padding: 20px; border-radius: 6px; margin-bottom: 24px;">
          <p style="color: #1f2937; margin: 0; line-height: 1.8; font-size: 15px; white-space: pre-wrap;">${message}</p>
        </div>
        
        <!-- Important Notice Box -->
        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0; color: #1e40af; font-size: 13px; line-height: 1.6;">
            <strong>Please review this message carefully.</strong> If you have any questions or need clarification, please reach out to your mentor.
          </p>
        </div>
        
        <!-- Footer -->
        <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 24px;">
          <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
            Best regards,<br>
            <strong style="color: #1f2937;">Your Mentor</strong>
          </p>
          <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 12px;">
            VCET Connect - Leave Management System
          </p>
        </div>
      </div>
    </div>
  </div>`,
});

// General purpose template generator for custom notifications
export const generateCustomTemplate = (type, title, message, studentName) => ({
  subject: title,
  text: `\n\n${message}\n\nBest regards,\nVCET Connect Team`,
  html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #1a56db;">${title}</h2>
    <p>${message}</p>
    <div style="margin-top: 20px; padding: 15px; background-color: #f3f4f6; border-radius: 8px;">
      <p style="margin: 0; color: #4b5563;">Best regards,<br>VCET Connect Team</p>
    </div>
  </div>`,
});
