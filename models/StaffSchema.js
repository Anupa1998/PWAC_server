const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  name:{
    type: String,
    required: true,
  },
  position: {
    type: String,
    required: true,
  },
  email:{
    type: String,
  },
  expertise:{
    type: String,
  },
  description:{
    type: String,
    required: true,
  },
  imageUrl:{
    type: String,
    required:true,
  }
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
