const r = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const s = require('../services/appointments.service');
r.use(authGuard);
r.post('/', authorize('patient'), validateAppointment, async (req, res, next) => {
  try { res.status(201).json({ success: true, data: await s.create(req.user.id, req.body) }); } catch (e) { next(e); }
});
// NOTE: /my must be declared before /:id routes
r.get('/my', authorize('patient'), async (req, res, next) => {
  try { res.json({ success: true, data: await s.listMine(req.user.id) }); } catch (e) { next(e); }
});
r.patch('/:id/cancel', authorize('patient'), async (req, res, next) => {
  try { res.json({ success: true, data: await s.cancel(req.user.id, req.params.id) }); } catch (e) { next(e); }
});
r.patch('/:id/status', authorize('doctor'), async (req, res, next) => {
  try { res.json({ success: true, data: await s.advance(req.params.id) }); } catch (e) { next(e); }
});
module.exports = r;
