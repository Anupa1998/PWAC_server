const express = require('express');
const router = express.Router();
const DisabledDateController = require('../controller/DisabledDateController');

router.post('/create', DisabledDateController.saveDisabledDate);
router.get('/get', DisabledDateController.getDisabledDate);
router.delete('/delete/:date', DisabledDateController.deleteDisabledDate); // added :date param

module.exports = router;
