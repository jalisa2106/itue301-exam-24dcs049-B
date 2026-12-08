const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const cache = require('../lib/cache');
const AppError = require('../lib/AppError');
const KEY = 'doctors:all';

exports.list = async () => {
  const hit = cache.get(KEY);
  if (hit) return { doctors: hit, cache: 'HIT' };
  const doctors = await Doctor.find().lean();
  cache.set(KEY, doctors, 60);
  return { doctors, cache: 'MISS' };
};

exports.toggle = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, 'Invalid doctor id');
  const doc = await Doctor.findById(id);
  if (!doc) throw new AppError(404, 'Doctor not found');
  doc.isAvailable = !doc.isAvailable;
  await doc.save();
  cache.del(KEY);
  return doc;
};
