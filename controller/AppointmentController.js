const Appointment = require('../models/Appointment.js');
const DisabledDate = require('../models/DisabledDate');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { sendAppointmentEmail } = require('../utils/sendEmails'); // existing function


// Month names array
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];



// Create new appointment
const createAppointment = async (req, res) => {
  try {
    const { preferredDate } = req.body;
    if (!preferredDate) return res.status(400).json({ message: 'Preferred date is required' });

    const selectedDate = new Date(preferredDate);
    selectedDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) return res.status(400).json({ message: 'Cannot select past dates' });

    const day = selectedDate.getDay();
    if (day === 0 || day === 6) return res.status(400).json({ message: 'Weekends are not available' });

    const disabled = await DisabledDate.findOne({ date: selectedDate });
    if (disabled) return res.status(400).json({ message: 'This date is disabled. Please choose another date.' });

    const newAppointment = new Appointment(req.body);
    await newAppointment.save();

    res.status(201).json({ message: 'Appointment booked successfully!', data: newAppointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to book appointment', error: error.message });
  }
};

// Get appointments with pagination & filters
const getAppointments = async (req, res) => {
  try {
    let { page = 1, limit = 5, search = "", status, date, active } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    // Automatically mark past appointments as inactive


    // Get current date at 00:00:00
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await Appointment.updateMany(
      { preferredDate: { $lt: today } }, // only before today
      { $set: { active: false } }
    );

    const filter = {};
    if (search) filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
    if (status && ["Pending", "Approved", "Rejected"].includes(status)) filter.status = status;
    if (date) {
      const selectedDate = new Date(date);
      selectedDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(selectedDate);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.preferredDate = { $gte: selectedDate, $lt: nextDay };
    }
    if (active !== undefined) filter.active = active === "true";

    const total = await Appointment.countDocuments(filter);
    const appointments = await Appointment.find(filter)
      .sort({ preferredDate: 1, preferredTime: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({ data: appointments, currentPage: page, totalPages, totalItems: total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch appointments", error: error.message });
  }
};

// Update appointment status with remarks
const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;
    if (!status || !['Approved', 'Rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    const oldStatus = appointment.status || 'Pending';
    const oldRemarks = appointment.remarks || '';
    if (oldStatus === status && oldRemarks === (remarks || '')) return res.status(400).json({ message: 'No changes to update' });

    appointment.status = status;
    appointment.remarks = remarks || '';
    await appointment.save();

    const subject = 'Psychological Wellbeing and Assessment Center — Appointment Update';
    const body = oldStatus !== status
      ? `Your appointment status has been updated to: ${status}.\n\nDate: ${appointment.preferredDate.toDateString()}\nTime: ${appointment.preferredTime}\nRemarks: ${appointment.remarks || 'None'}`
      : `Remarks for your appointment have been updated.\n\nDate: ${appointment.preferredDate.toDateString()}\nTime: ${appointment.preferredTime}\nRemarks: ${appointment.remarks || 'None'}`;

    try { await sendAppointmentEmail(appointment.email, subject, body); } catch (emailErr) { console.error(emailErr); }

    res.status(200).json({ message: `Appointment ${status.toLowerCase()} successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update appointment', error: error.message });
  }
};

// Update attendance
const updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { attendance } = req.body;

    if (!['Present', 'Absent'].includes(attendance)) {
      return res.status(400).json({ message: 'Invalid attendance value' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    appointment.attendance = attendance;
    await appointment.save();

    res.status(200).json({ message: `Attendance updated to ${attendance}`, data: appointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update attendance', error: error.message });
  }
};


const generateAppointmentPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const appt = await Appointment.findById(id);
    if (!appt) return res.status(404).json({ message: "Appointment not found" });

    const doc = new PDFDocument({ margin: 50, size: "A4" });

    // Set response headers
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Appointment-${appt._id}.pdf`
    );
    res.setHeader("Content-Type", "application/pdf");

    doc.pipe(res);

    // Title
    doc.fontSize(20).text("Appointment Details", { align: "center", underline: true });
    doc.moveDown(2);

    // Small font, bullet points, more line spacing
    const bulletFontSize = 10;
    const lineSpacing = 6;

    const renderBullet = (label, value) => {
      doc.font("Helvetica-Bold").fontSize(bulletFontSize).text(`• ${label}: `, { continued: true });
      doc.font("Helvetica").fontSize(bulletFontSize).text(value || "N/A");
      doc.moveDown(0.5); // spacing after each bullet
    };

    renderBullet("Name", appt.name);
    renderBullet("Email", appt.email);
    renderBullet("Phone", appt.phone);
    renderBullet("Affiliation", appt.affiliation);
    renderBullet("Appointment Types", appt.appointmentTypes.join(", "));
    renderBullet("Date", new Date(appt.preferredDate).toLocaleDateString());
    renderBullet("Time", appt.preferredTime);
    renderBullet("Visit Reason", appt.visitReason);
    renderBullet("Accessibility", appt.accessibility);
    renderBullet("Meeting Mode", appt.meetingMode);
    renderBullet("Attendance", appt.attendance || "Not Marked");

    // Extra spacing at bottom
    doc.moveDown(2);
    doc.end();
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.status(500).json({ message: "Failed to generate PDF", error: error.message });
    }
  }
};

const generateReportPDF = async (req, res) => {
  try {
    const { type, status, date, month, year } = req.query;

    if (!["daily", "monthly"].includes(type))
      return res.status(400).json({ message: "Invalid report type" });
    if (!["Approved", "Rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const filter = { status };

    // Daily report
    if (type === "daily") {
      if (!date) return res.status(400).json({ message: "Date is required for daily report" });

      const selectedDate = new Date(date);
      selectedDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(selectedDate);
      nextDay.setDate(nextDay.getDate() + 1);

      filter.preferredDate = { $gte: selectedDate, $lt: nextDay };
    }

    // Monthly report
    if (type === "monthly") {
      if (!month || !year) return res.status(400).json({ message: "Month and year are required for monthly report" });

      // Convert month name to index
      const monthIndex = months.indexOf(month);
      if (monthIndex === -1) return res.status(400).json({ message: "Invalid month" });

      const startDate = new Date(year, monthIndex, 1);
      const endDate = new Date(year, monthIndex + 1, 1);

      filter.preferredDate = { $gte: startDate, $lt: endDate };
    }

    const appointments = await Appointment.find(filter).sort({ preferredDate: 1, preferredTime: 1 });

    if (!appointments.length) {
      // Send a small PDF saying "No appointments found"
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      res.setHeader("Content-Disposition", `attachment; filename=No-Appointments.pdf`);
      res.setHeader("Content-Type", "application/pdf");
      doc.pipe(res);
      doc.fontSize(16).text("No appointments found for the selected criteria.", { align: "center", valign: "center" });
      doc.end();
      return;
    }

    // Create PDF
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Appointment-Report-${Date.now()}.pdf`
    );
    res.setHeader("Content-Type", "application/pdf");
    doc.pipe(res);

    // Title
    doc.fontSize(18).text(`${status} Appointments Report (${type === "daily" ? "Daily" : "Monthly"})`, { align: "center", underline: true });
    doc.moveDown(2);

    // Small font, bullet points, line spacing
    const bulletFontSize = 10;
    const lineSpacing = 4;

    appointments.forEach((appt, index) => {
      doc.font("Helvetica-Bold").fontSize(bulletFontSize).text(`${index + 1}. Date & Time: `, { continued: true });
      doc.font("Helvetica").fontSize(bulletFontSize).text(`${new Date(appt.preferredDate).toLocaleDateString()} ${appt.preferredTime}`);

      doc.text(`   Name: ${appt.name}`, { indent: 10 });
      doc.text(`   Email: ${appt.email}`, { indent: 10 });
      doc.text(`   Phone: ${appt.phone}`, { indent: 10 });
      doc.text(`   Affiliation: ${appt.affiliation}`, { indent: 10 });
      doc.text(`   Attendance: ${appt.attendance || "Not Marked"}`, { indent: 10 });
      doc.moveDown(lineSpacing / 10); // spacing between appointments
    });

    doc.end();

  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.status(500).json({ message: "Failed to generate PDF", error: error.message });
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  updateAttendance,
  generateAppointmentPDF,
  generateReportPDF,
};
