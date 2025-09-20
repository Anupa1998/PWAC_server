const express = require('express');
const router = express.Router();
const resourceController = require('../controller/ResourcesController');
const verifyToken = require('../middleware/auth');

router.post('/create', verifyToken(['admin']), resourceController.createResources);
router.get('/all', resourceController.getResources);
router.get('/getById/:id', resourceController.getResourceById);
router.put('/update/:id', verifyToken(['admin']), resourceController.editResources);
router.delete('/delete/:id', verifyToken(['admin']), resourceController.deleteResources);

module.exports = router;