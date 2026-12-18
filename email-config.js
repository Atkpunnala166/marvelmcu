// Email OTP Configuration (EmailJS — works on GitHub Pages & localhost with zero backend!)
// Free setup (200 emails/month using your Gmail):
// 1. Create a free account at https://www.emailjs.com/
// 2. Email Services -> Add New Service -> Gmail -> Connect your Gmail -> copy "Service ID"
// 3. Email Templates -> Create New Template:
//    - To Email field: {{to_email}}
//    - Subject: MCU Order Vault OTP Code: {{otp_code}}
//    - Content: Hello {{to_name}}, your 6-digit verification OTP is {{otp_code}}. Valid for {{expiry_minutes}} minutes.
//    -> Save & copy "Template ID"
// 4. Account -> General -> copy "Public Key"
// 5. Paste the three values below:
window.MCU_EMAIL_CONFIG = {
  emailjsPublicKey: "_5-ewAJqs59tqW6ww",
  emailjsServiceId: "service_i6plehp",
  emailjsTemplateId: "template_ancsjt8",
  otpExpiryMinutes: 10
};
