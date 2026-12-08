const config = require('./config');
require('./listeners/reminderListener'); // register once
const connectDB = require('./config/db');
const app = require('./app');
connectDB()
  .then(() => app.listen(config.port, () => console.log(`[SERVER] listening on ${config.port}`)))
  .catch((e) => { console.error('[DB] connection failed:', e.message); process.exit(1); });
