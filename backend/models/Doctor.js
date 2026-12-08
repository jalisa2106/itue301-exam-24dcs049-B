const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: [true, 'name is required'], trim: true },
  specialization: { type: String, required: [true, 'specialization is required'], trim: true },
  consultationFee: { type: Number, required: [true, 'consultationFee is required'], min: [100, 'fee min 100'], max: [5000, 'fee max 5000'] },
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('Doctor', schema);
