const nodemailer = require('nodemailer');

// Existing function (keep as-is)
const sendEmail = async (to, message) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: 'Email Verification OTP',
    text: message,
  });
};

// New function for appointment emails
const sendAppointmentEmail = async (to, subject, body) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: subject,
    text: body,
  });
};

module.exports = {
  sendEmail,           // existing function
  sendAppointmentEmail // new function for appointments
};
