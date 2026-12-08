const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const validateAppointment = require('../middleware/validateAppointment');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const events = require('../events/appointmentEvents');
const appointmentsService = require('../services/appointments.service');

const mockRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; return res; };
  return res;
};

describe('M03 Booking & Reminders', () => {
  it('validateAppointment returns 400 for invalid fields before DB call', () => {
    const req = { body: { doctorId: 'bad', date: '2000-01-01', timeSlot: '15:00', visitType: 'phone' } };
    const res = mockRes();
    let called = false;
    validateAppointment(req, res, () => { called = true; });
    assert.equal(called, false);
    assert.equal(res.statusCode, 400);
    assert.equal(Array.isArray(res.body.message), true);
    assert.equal(res.body.message.length, 4);
  });

  it('validateAppointment normalizes valid date to midnight UTC', () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const req = { body: { doctorId: new mongoose.Types.ObjectId().toString(), date: tomorrow, timeSlot: '09:00', visitType: 'video' } };
    const res = mockRes();
    let called = false;
    validateAppointment(req, res, () => { called = true; });
    assert.equal(called, true);
    assert.equal(req.body.date instanceof Date, true);
    assert.equal(req.body.date.getUTCHours(), 0);
  });

  it('create computes 80% fee for video, checks clash, and emits appointment-booked', async () => {
    const origDocFind = Doctor.findById;
    const origApptFindOne = Appointment.findOne;
    const origApptCreate = Appointment.create;

    Doctor.findById = async () => ({ _id: 'd1', name: 'Dr. Asha', consultationFee: 505, isAvailable: true });
    Appointment.findOne = async () => null;
    Appointment.create = async (payload) => payload;

    let emitted = null;
    const handler = (p) => { emitted = p; };
    events.once('appointment-booked', handler);

    try {
      const appt = await appointmentsService.create('u1', {
        doctorId: 'd1',
        date: new Date('2026-12-20T00:00:00.000Z'),
        timeSlot: '10:00',
        visitType: 'video',
        fee: 1, // client-sent fee must be ignored
      });
      assert.equal(appt.fee, Math.round(0.8 * 505));
      assert.match(appt.appointmentNo, /^MS\d+/);
      assert.equal(emitted.appointmentNo, appt.appointmentNo);
    } finally {
      events.removeListener('appointment-booked', handler);
      Doctor.findById = origDocFind;
      Appointment.findOne = origApptFindOne;
      Appointment.create = origApptCreate;
    }
  });

  it('create throws 409 when slot is already booked', async () => {
    const origDocFind = Doctor.findById;
    const origApptFindOne = Appointment.findOne;
    Doctor.findById = async () => ({ _id: 'd1', name: 'Dr. Asha', consultationFee: 500, isAvailable: true });
    Appointment.findOne = async () => ({ _id: 'a1' });
    try {
      await assert.rejects(
        () => appointmentsService.create('u1', { doctorId: 'd1', date: new Date(), timeSlot: '10:00', visitType: 'in-person' }),
        (err) => err.status === 409
      );
    } finally {
      Doctor.findById = origDocFind;
      Appointment.findOne = origApptFindOne;
    }
  });
});
