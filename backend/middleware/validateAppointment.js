const mongoose = require('mongoose');
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const TYPES = ['in-person', 'video'];
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errs = [];
  if (!doctorId || !mongoose.isValidObjectId(doctorId)) errs.push('doctorId must be a valid id');
  const d = new Date(date);
  if (!date || isNaN(d)) errs.push('date must be a valid date');
  else {
    const today = new Date(); today.setUTCHours(0, 0, 0, 0);
    const day = new Date(d); day.setUTCHours(0, 0, 0, 0);
    if (day < today) errs.push('date must not be in the past');
    else req.body.date = day;
  }
  if (!SLOTS.includes(timeSlot)) errs.push(`timeSlot must be one of ${SLOTS.join(', ')}`);
  if (visitType !== undefined && !TYPES.includes(visitType)) errs.push('visitType must be in-person or video');
  if (errs.length) return res.status(400).json({ success: false, message: errs });
  next();
};
