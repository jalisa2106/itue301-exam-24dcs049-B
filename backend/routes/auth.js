const r = require('express').Router();
const s = require('../services/auth.service');
r.post('/register', async (req, res, next) => { try { res.status(201).json({ success: true, ...(await s.register(req.body || {})) }); } catch (e) { next(e); } });
r.post('/login', async (req, res, next) => { try { res.status(200).json({ success: true, ...(await s.login(req.body || {})) }); } catch (e) { next(e); } });
module.exports = r;
