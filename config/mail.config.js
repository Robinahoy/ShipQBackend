const nodemailer = require("nodemailer");
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.APP_MAIL,       // Club's Gmail
    pass: process.env.APP_PASSWORD,        // 16-digit App Password
  },
});


module.exports = transporter;