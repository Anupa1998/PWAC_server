const express = require('express');
const router = express.Router();
const multer = require('multer');
const staffController = require('../controller/StaffController');
const verifyToken = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/staff'),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// Create staff (admin only)
router.post('/create', verifyToken(['admin']), upload.single('image'), staffController.createStaff);

// Get all staff
router.get('/all', staffController.getStaff);

// Edit staff by id (admin only)
router.put('/update/:id', verifyToken(['admin']), upload.single('image'), staffController.editStaff);

// Delete staff by id (admin only)
router.delete('/delete/:id', verifyToken(['admin']), staffController.deleteStaff);

module.exports = router;
