const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  createNewsEvent,
  getNewsEvents,
  updateNewsEvent,
  deleteNewsEvent
} = require('../controller/NewsEventController');
const verifyToken = require('../middleware/auth');

// Multer storage config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/news'),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

// Multer upload with size limits
const upload = multer({
  storage,
  limits: {
    fieldSize: 25 * 1024 * 1024, // 25 MB for large form fields (like HTML)
    fileSize: 5 * 1024 * 1024,   // 5 MB max image size
  }
});

// Routes

// Create News/Event (admin only)
router.post('/create', verifyToken(['admin']), upload.single('image'), createNewsEvent);

// Get all News/Events (public, no auth)
router.get('/all', getNewsEvents);

// Update News/Event by ID (admin only)
router.put('/update/:id', verifyToken(['admin']), upload.single('image'), updateNewsEvent);

// Delete News/Event by ID (admin only)
router.delete('/delete/:id', verifyToken(['admin']), deleteNewsEvent);

module.exports = router;
