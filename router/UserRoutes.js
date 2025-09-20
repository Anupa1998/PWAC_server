const express = require('express');
const router = express.Router();
const UserController = require('../controller/UserController');
const verifyToken = require('../middleware/auth');

router.post('/signup', UserController.signup);
router.post('/verify-otp', UserController.verifyOTP);
router.post('/resend-otp', UserController.resendOTP);
router.post('/login', UserController.login);
router.get('/getusers', UserController.getUsers);
router.delete('/delete/:id', UserController.deleteUser);
router.patch('/toggleActive/:id', UserController.toggleActive);
router.put('/update/:id', UserController.updateUser);


// ✅ Added route handler for dashboard
router.get('/dashboard', verifyToken(['admin']), (req, res) => {
    res.json({ message: "Welcome to Admin Dashboard", user: req.user });
});

module.exports = router;
