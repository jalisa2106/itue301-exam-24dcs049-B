const mongoose = require('mongoose');
const { mongoUri } = require('../config');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const utcDay = (offsetDays) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

const computeFee = (doctor, visitType) =>
  visitType === 'video' ? Math.round(0.8 * doctor.consultationFee) : doctor.consultationFee;

(async () => {
  await mongoose.connect(mongoUri);

  const patient = await User.findOne({ email: 'patient@medislot.test' });
  const doctors = await Doctor.find().sort({ name: 1 });
  if (!patient || doctors.length < 3) {
    throw new Error('Run "npm run seed" first so demo patient and >= 3 doctors exist.');
  }

  const byName = (part) => doctors.find((d) => d.name.includes(part)) || doctors[0];
  const asha = byName('Asha');
  const rohan = byName('Rohan');
  const neha = byName('Neha');

  await Appointment.deleteMany({ patientId: patient._id });

  const entries = [
    {
      appointmentNo: 'MS1796720001001',
      patientId: patient._id,
      doctorId: asha._id,
      date: utcDay(1),
      timeSlot: '09:30',
      visitType: 'in-person',
      fee: computeFee(asha, 'in-person'),
      status: 'booked',
    },
    {
      appointmentNo: 'MS1796720001002',
      patientId: patient._id,
      doctorId: rohan._id,
      date: utcDay(2),
      timeSlot: '10:30',
      visitType: 'video',
      fee: computeFee(rohan, 'video'),
      status: 'checked-in',
    },
    {
      appointmentNo: 'MS1796720001003',
      patientId: patient._id,
      doctorId: asha._id,
      date: utcDay(3),
      timeSlot: '11:00',
      visitType: 'video',
      fee: computeFee(asha, 'video'),
      status: 'in-consultation',
    },
    {
      appointmentNo: 'MS1796720001004',
      patientId: patient._id,
      doctorId: rohan._id,
      date: utcDay(4),
      timeSlot: '11:30',
      visitType: 'in-person',
      fee: computeFee(rohan, 'in-person'),
      status: 'completed',
    },
    {
      appointmentNo: 'MS1796720001005',
      patientId: patient._id,
      doctorId: neha._id,
      date: utcDay(5),
      timeSlot: '12:00',
      visitType: 'in-person',
      fee: computeFee(neha, 'in-person'),
      status: 'cancelled',
    },
  ];

  await Appointment.insertMany(entries);
  const count = await Appointment.countDocuments({ patientId: patient._id });
  console.log(`[SEED:APPOINTMENTS] done (${count} appointments for ${patient.email})`);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
