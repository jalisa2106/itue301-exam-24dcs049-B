const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const events = require('../events/appointmentEvents');
const AppError = require('../lib/AppError');

const NEXT = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };
const checkId = (id) => { if (!mongoose.isValidObjectId(id)) throw new AppError(400, 'Invalid appointment id'); };

exports.create = async (userId, { doctorId, date, timeSlot, visitType = 'in-person' }) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) throw new AppError(400, 'Doctor not found or unavailable');
  const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) throw new AppError(409, 'Slot already booked');
  const fee = visitType === 'video' ? Math.round(0.8 * doctor.consultationFee) : doctor.consultationFee;
  const appt = await Appointment.create({
    appointmentNo: 'MS' + Date.now() + Math.floor(1000 + Math.random() * 9000),
    patientId: userId, doctorId, date, timeSlot, visitType, fee,
  });
  events.emit('appointment-booked', { appointmentNo: appt.appointmentNo, doctorName: doctor.name, date: appt.date, timeSlot });
  return appt;
};

exports.listMine = (userId) =>
  Appointment.find({ patientId: userId }).sort({ date: -1 }).populate('doctorId', 'name specialization');

exports.cancel = async (userId, id) => {
  checkId(id);
  const appt = await Appointment.findById(id);
  if (!appt) throw new AppError(404, 'Appointment not found');
  if (String(appt.patientId) !== String(userId)) throw new AppError(403, 'Not your appointment');
  if (appt.status !== 'booked') throw new AppError(400, 'Only booked appointments can be cancelled');
  appt.status = 'cancelled';
  await appt.save();
  return appt.populate('doctorId', 'name specialization');
};

exports.advance = async (id) => {
  checkId(id);
  const appt = await Appointment.findById(id);
  if (!appt) throw new AppError(404, 'Appointment not found');
  const next = NEXT[appt.status];
  if (!next) throw new AppError(400, `Cannot advance from status '${appt.status}'`);
  appt.status = next;
  await appt.save();
  return appt;
};
