const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const WorkshopController = require('../controller/WorkshopController');
const verifyToken = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/workshop';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// Create workshop with image upload
router.post('/create', verifyToken(['admin']), upload.single('image'), WorkshopController.createWorkshop);

// Get paginated workshops (with optional search)
router.get('/all', WorkshopController.getWorkshops);

// Update workshop by id (image optional)
router.put('/update/:id', verifyToken(['admin']), upload.single('image'), WorkshopController.editWorkshop);

// Delete workshop by id
router.delete('/delete/:id', verifyToken(['admin']), WorkshopController.deleteWorkshop);

router.get('/getById/:id', WorkshopController.getWorkshopById);

module.exports = router;
