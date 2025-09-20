const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    email:{
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    fullName: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        required: true,
        default: 'user',
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    verified: {
        type: Boolean,
        default: false
    },
    signUpOTP:{
        type: String,
    },
    signUpOTPExpires:{
        type: Date,
    },
    passwordResetOTP:{
        type: String,
    },
    passwordResetOTPExpire:{
        type: Date,
    }
}, {timestamps: true});

module.exports = mongoose.model('User', UserSchema);