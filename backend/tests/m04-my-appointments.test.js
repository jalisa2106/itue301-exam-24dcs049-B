const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Appointment = require('../models/Appointment');
const appointmentsService = require('../services/appointments.service');

describe('M04 My Appointments & Cancel', () => {
  it('listMine filters by patientId, sorts date desc, and populates doctorId', async () => {
    const origFind = Appointment.find;
    let capturedQuery, capturedSort, capturedPop;
    Appointment.find = (q) => {
      capturedQuery = q;
      return {
        sort: (s) => {
          capturedSort = s;
          return {
            populate: async (field, sel) => {
              capturedPop = [field, sel];
              return [{ _id: 'a1' }];
            },
          };
        },
      };
    };
    try {
      const res = await appointmentsService.listMine('u1');
      assert.deepEqual(capturedQuery, { patientId: 'u1' });
      assert.deepEqual(capturedSort, { date: -1 });
      assert.deepEqual(capturedPop, ['doctorId', 'name specialization']);
      assert.equal(res.length, 1);
    } finally {
      Appointment.find = origFind;
    }
  });

  it('cancel rejects invalid id (400), missing (404), wrong owner (403), and non-booked (400)', async () => {
    await assert.rejects(() => appointmentsService.cancel('u1', 'bad'), (e) => e.status === 400);

    const origFindById = Appointment.findById;
    try {
      Appointment.findById = async () => null;
      await assert.rejects(
        () => appointmentsService.cancel('u1', new mongoose.Types.ObjectId().toString()),
        (e) => e.status === 404
      );

      Appointment.findById = async () => ({ patientId: 'u2', status: 'booked' });
      await assert.rejects(
        () => appointmentsService.cancel('u1', new mongoose.Types.ObjectId().toString()),
        (e) => e.status === 403
      );

      Appointment.findById = async () => ({ patientId: 'u1', status: 'completed' });
      await assert.rejects(
        () => appointmentsService.cancel('u1', new mongoose.Types.ObjectId().toString()),
        (e) => e.status === 400
      );

      const appt = {
        patientId: 'u1',
        status: 'booked',
        save: async () => {},
        populate: async () => appt,
      };
      Appointment.findById = async () => appt;
      const updated = await appointmentsService.cancel('u1', new mongoose.Types.ObjectId().toString());
      assert.equal(updated.status, 'cancelled');
    } finally {
      Appointment.findById = origFindById;
    }
  });
});
