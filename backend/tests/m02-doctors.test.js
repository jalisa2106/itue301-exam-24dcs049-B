const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Doctor = require('../models/Doctor');
const cache = require('../lib/cache');
const doctorsService = require('../services/doctors.service');

describe('M02 Doctors & Caching', () => {
  beforeEach(() => {
    cache.del('doctors:all');
  });

  it('list returns MISS then HIT from cache', async () => {
    const origFind = Doctor.find;
    let dbCalls = 0;
    Doctor.find = () => ({
      lean: async () => {
        dbCalls += 1;
        return [{ _id: 'd1', name: 'Dr. Asha Mehta', specialization: 'General', consultationFee: 500, isAvailable: true }];
      },
    });
    try {
      const first = await doctorsService.list();
      assert.equal(first.cache, 'MISS');
      assert.equal(first.doctors.length, 1);

      const second = await doctorsService.list();
      assert.equal(second.cache, 'HIT');
      assert.equal(dbCalls, 1);
    } finally {
      Doctor.find = origFind;
    }
  });

  it('toggle rejects invalid ObjectId with 400', async () => {
    await assert.rejects(() => doctorsService.toggle('bad-id'), (err) => err.status === 400);
  });

  it('toggle returns 404 for unknown doctor', async () => {
    const origFindById = Doctor.findById;
    Doctor.findById = async () => null;
    try {
      await assert.rejects(
        () => doctorsService.toggle(new mongoose.Types.ObjectId().toString()),
        (err) => err.status === 404
      );
    } finally {
      Doctor.findById = origFindById;
    }
  });

  it('toggle flips isAvailable and invalidates doctors:all cache', async () => {
    cache.set('doctors:all', [{ _id: 'd1' }], 60);
    const origFindById = Doctor.findById;
    const doc = { _id: 'd1', isAvailable: true, save: async () => {} };
    Doctor.findById = async () => doc;
    try {
      const updated = await doctorsService.toggle(new mongoose.Types.ObjectId().toString());
      assert.equal(updated.isAvailable, false);
      assert.equal(cache.get('doctors:all'), undefined);
    } finally {
      Doctor.findById = origFindById;
    }
  });
});
