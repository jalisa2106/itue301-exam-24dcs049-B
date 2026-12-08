// Tiny in-memory fixed-window limiter (per IP)
module.exports = ({ windowMs = 60000, max = 100 } = {}) => {
  const hits = new Map();
  setInterval(() => hits.clear(), windowMs).unref();
  return (req, res, next) => {
    const n = (hits.get(req.ip) || 0) + 1;
    hits.set(req.ip, n);
    if (n > max) return res.status(429).json({ success: false, message: 'Too many requests' });
    next();
  };
};
