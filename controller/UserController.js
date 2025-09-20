const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/UserSchema');
const JWT_SECRET = process.env.JWT_SECRET;
const sendEmail = require('../utils/sendEmails');

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

const signup = async (req, resp) => {
    const { email, fullName, password } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
        return resp.status(400).json({ message: "Already register from this email!", data: null });
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const otp = generateOTP();
        const otpExpire = Date.now() + 10 * 60 * 1000;

        const createdUser = new User({
            email,
            fullName,
            password: hashedPassword,
            isActive: true,
            signUpOTP: otp,
            signUpOTPExpires: otpExpire,
        });
        await createdUser.save();

        await sendEmail(email, `Your OTP is : ${otp}`);

        resp.status(201).json({ message: "User Saved", data: null })
    } catch (err) {
        console.error(err);
        resp.status(500).json({ message: "Internal Server Error", data: null });
    }
}

const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'User not found' });
        if (user.verified) return res.status(400).json({ message: 'User already verified' });



        if (user.signUpOTP !== otp || Date.now() > user.signUpOTPExpires) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        user.verified = true;
        user.signUpOTP = undefined;
        user.signUpOTPExpires = undefined;



        await user.save();

        res.json({ message: 'Email verified successfully' });
    } catch {
        res.status(500).json({ message: 'Server error' });
    }
}

const resendOTP = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'User not found' });
        if (user.verified) return res.status(400).json({ message: 'User already verified' });

        const otp = generateOTP();
        const otpExpire = Date.now() + 10 * 60 * 1000;

        user.signUpOTP = otp;
        user.signUpOTPExpires = otpExpire;

        await user.save();

        await sendEmail(email, `Your new OTP is: ${otp}`);

        res.json({ message: 'New OTP sent to email' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
}

const login = async (req, resp) => {
    const { email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (!userExists) return resp.status(404).json({ message: "not found", data: null });
        if (!userExists.verified) return resp.status(400).json({ message: 'Email not verified' });

        const isMatch = await bcrypt.compare(password, userExists.password);
        if (!isMatch) return resp.status(403).json({ message: "Wrong Password", data: null });

        const payload = { userId: userExists._id, email: userExists.email, role: userExists.role };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

        return resp.status(200).json({ message: "success", data: { token: token, role: userExists.role } });

    } catch (err) {
        resp.status(500).json({ message: 'Server error', err });
    }
}


const getUsers = async (req, resp) => {
    try {
        const users = await User.find({}, '-password'); // Exclude password
        resp.json({ success: true, data: users });
    } catch (err) {
        resp.status(500).json({ success: false, message: 'Server error' });
    }
}

// Delete a user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({ success: true, message: "User deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Toggle Active/Inactive
const toggleActive = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            id,
            { isActive },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({ success: true, message: "User status updated", data: user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};


// Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, role } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { fullName, email, role },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, message: "User updated successfully", data: updatedUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
    signup,
    verifyOTP,
    resendOTP,
    login,
    getUsers,
    deleteUser,
    toggleActive,
    updateUser,
}