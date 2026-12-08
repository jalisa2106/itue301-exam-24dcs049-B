const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medislot';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const errorHandler = require('../middleware/errorHandler');
const User = require('../models/User');
const authService = require('../services/auth.service');

const mockRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; return res; };
  return res;
};

describe('M01 Auth & Middleware', () => {
  it('authGuard returns 401 when header missing or malformed', () => {
    const res = mockRes();
    let called = false;
    authGuard({ headers: {} }, res, () => { called = true; });
    assert.equal(called, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.success, false);
  });

  it('authGuard sets req.user for valid JWT', () => {
    const token = jwt.sign({ id: 'u1', role: 'patient' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    let called = false;
    authGuard(req, res, () => { called = true; });
    assert.equal(called, true);
    assert.deepEqual(req.user, { id: 'u1', role: 'patient' });
  });

  it('authorize returns 403 for disallowed role', () => {
    const res = mockRes();
    let called = false;
    authorize('doctor')({ user: { id: 'u1', role: 'patient' } }, res, () => { called = true; });
    assert.equal(called, false);
    assert.equal(res.statusCode, 403);
  });

  it('errorHandler maps ValidationError (400), 11000 (409), CastError (400), and 500 without stack', () => {
    const r1 = mockRes();
    errorHandler({ name: 'ValidationError', errors: { email: { message: 'email is required' } } }, {}, r1, () => {});
    assert.equal(r1.statusCode, 400);
    assert.deepEqual(r1.body, { success: false, message: ['email is required'] });

    const r2 = mockRes();
    errorHandler({ code: 11000 }, {}, r2, () => {});
    assert.equal(r2.statusCode, 409);

    const r3 = mockRes();
    errorHandler({ name: 'CastError', path: 'id' }, {}, r3, () => {});
    assert.equal(r3.statusCode, 400);

    const r4 = mockRes();
    errorHandler(new Error('secret boom'), {}, r4, () => {});
    assert.equal(r4.statusCode, 500);
    assert.equal(r4.body.message, 'Internal server error');
    assert.equal(r4.body.stack, undefined);
  });

  it('authService.register forces role patient and omits empty phone', async () => {
    const origCreate = User.create;
    let captured;
    User.create = async (doc) => {
      captured = doc;
      return { _id: 'u1', name: doc.name, email: doc.email, phone: doc.phone, role: doc.role };
    };
    try {
      const out = await authService.register({ name: 'Test', email: 't@test.com', password: 'Password123', phone: '', role: 'doctor' });
      assert.equal(captured.role, 'patient');
      assert.equal(captured.phone, undefined);
      assert.equal(out.user.role, 'patient');
      assert.equal(out.user.password, undefined);
    } finally {
      User.create = origCreate;
    }
  });

  it('authService.register rejects short password with 400', async () => {
    await assert.rejects(
      () => authService.register({ name: 'Test', email: 't@test.com', password: '123' }),
      (err) => err.status === 400
    );
  });
});
