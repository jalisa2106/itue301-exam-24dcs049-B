const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Appointment = require('../models/Appointment');
const appointmentsService = require('../services/appointments.service');

describe('M05 Doctor Panel & Status Flow', () => {
  it('advance rejects invalid id (400) and unknown id (404)', async () => {
    await assert.rejects(() => appointmentsService.advance('bad'), (e) => e.status === 400);

    const origFindById = Appointment.findById;
    Appointment.findById = async () => null;
    try {
      await assert.rejects(
        () => appointmentsService.advance(new mongoose.Types.ObjectId().toString()),
        (e) => e.status === 404
      );
    } finally {
      Appointment.findById = origFindById;
    }
  });

  it('advance progresses booked -> checked-in -> in-consultation -> completed and rejects terminal statuses', async () => {
    const origFindById = Appointment.findById;
    const appt = { status: 'booked', save: async () => {} };
    Appointment.findById = async () => appt;
    try {
      const id = new mongoose.Types.ObjectId().toString();
      await appointmentsService.advance(id);
      assert.equal(appt.status, 'checked-in');
      await appointmentsService.advance(id);
      assert.equal(appt.status, 'in-consultation');
      await appointmentsService.advance(id);
      assert.equal(appt.status, 'completed');

      await assert.rejects(() => appointmentsService.advance(id), (e) => e.status === 400);

      appt.status = 'cancelled';
      await assert.rejects(() => appointmentsService.advance(id), (e) => e.status === 400);
    } finally {
      Appointment.findById = origFindById;
    }
  });
});
