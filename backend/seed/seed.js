const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { mongoUri } = require('../config');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
(async () => {
  await mongoose.connect(mongoUri);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Mehta', specialization: 'General Physician', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Cardiologist', consultationFee: 1500, isAvailable: true },
    { name: 'Dr. Neha Patel', specialization: 'Dermatologist', consultationFee: 800, isAvailable: false },
  ]);
  await User.deleteMany({ email: { $in: ['patient@medislot.test', 'doctor@medislot.test'] } });
  const password = await bcrypt.hash('Password123', 10);
  await User.create([
    { name: 'Demo Patient', email: 'patient@medislot.test', password, phone: '9876543210', role: 'patient' },
    { name: 'Demo Doctor', email: 'doctor@medislot.test', password, phone: '9876543211', role: 'doctor' },
  ]);
  console.log('[SEED] done (demo password: Password123)');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
