const logger = require('../lib/logger');
module.exports = (err, req, res, next) => { // eslint-disable-line
  let status = err.status || 500;
  let message = err.status ? err.message : 'Internal server error';
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message); }
  else if (err.code === 11000) { status = 409; message = 'Duplicate value: resource already exists'; }
  else if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}`; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body'; }
  if (status === 500) logger.error(err.stack || err);
  res.status(status).json({ success: false, message });
};
