const express = require('express');
const router = express.Router();
const FaqController = require('../controller/FaqController');
const verifyToken = require('../middleware/auth');

router.post('/saveFaq', verifyToken(['admin']), FaqController.saveFaqs);
router.get('/getFaqs',FaqController.getFaqs);
router.put('/update/:id', verifyToken(['admin']), FaqController.editFaq);
router.delete('/delete/:id', verifyToken(['admin']), FaqController.deleteFaq);


module.exports = router;