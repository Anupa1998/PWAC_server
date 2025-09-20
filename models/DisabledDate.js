const mongoose = require('mongoose');

const disabledDateSchema = new mongoose.Schema({
    date: { type: Date, required: true, unique: true }
});

module.exports = mongoose.model('DisabledDate', disabledDateSchema);

