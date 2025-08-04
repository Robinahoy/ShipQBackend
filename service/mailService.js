const transporter = require('../config/mail.config'); // ✅ import transporter

async function sendMail(from, to, subject, text) {
  try {
    const info = await transporter.sendMail({
      from: `"ShipQ" <${from}>`,
      to,
      subject,
      text,
      html: `<p>${text}</p>`,
    });

    console.log("Email sent:", info.messageId);
  } catch (err) {
    console.error("Email failed:", err);
  }
}

module.exports = sendMail;
