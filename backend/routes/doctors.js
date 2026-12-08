const r = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const s = require('../services/doctors.service');
r.get('/', async (req, res, next) => {
  try { const { doctors, cache } = await s.list(); res.set('X-Cache', cache).json({ success: true, data: doctors }); } catch (e) { next(e); }
});
r.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try { res.json({ success: true, data: await s.toggle(req.params.id) }); } catch (e) { next(e); }
});
module.exports = r;
