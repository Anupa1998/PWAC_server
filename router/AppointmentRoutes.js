const express = require('express');
const router = express.Router();
const AppointmentController = require('../controller/AppointmentController');

// Create a new appointment
router.post('/create', AppointmentController.createAppointment);

// Get appointments with filters
router.get('/get', AppointmentController.getAppointments);

// Update appointment status (Approve / Reject)
router.put('/update-status/:id', AppointmentController.updateAppointmentStatus);

router.put('/update-attendance/:id', AppointmentController.updateAttendance);

router.get("/print/:id", AppointmentController.generateAppointmentPDF);

// In AppointmentRoutes.js
router.get("/generate-report", AppointmentController.generateReportPDF);

module.exports = router;
