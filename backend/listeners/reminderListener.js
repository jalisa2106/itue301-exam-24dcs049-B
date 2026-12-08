const events = require('../events/appointmentEvents');
events.on('appointment-booked', async (p) => {
  try {
    console.log(`[REMINDER] start ${p.appointmentNo} ${new Date().toISOString()}`);
    await new Promise((r) => setTimeout(r, 2000));
    console.log(`[REMINDER] done ${p.appointmentNo} ${new Date().toISOString()}`);
  } catch (e) {
    console.error('[REMINDER] failed', e.message);
  }
});
