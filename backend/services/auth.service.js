const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../lib/AppError');
const { jwtSecret } = require('../config');

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, ...(u.phone && { phone: u.phone }), role: u.role });
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, jwtSecret, { expiresIn: '1h' });

exports.register = async ({ name, email, password, phone }) => {
  if (typeof phone === 'string' && phone.trim() === '') phone = undefined; // empty phone treated as absent
  if (typeof password !== 'string' || password.length < 6) throw new AppError(400, 'password must be at least 6 characters');
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash, phone, role: 'patient' });
  return { user: publicUser(user) };
};

exports.login = async ({ email, password }) => {
  if (typeof email !== 'string' || typeof password !== 'string') throw new AppError(400, 'email and password required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw new AppError(401, 'Invalid credentials');
  return { token: sign(user), user: publicUser(user) };
};
