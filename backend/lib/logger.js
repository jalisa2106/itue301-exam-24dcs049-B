const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const current = LEVELS[process.env.LOG_LEVEL] ?? LEVELS.info;
const log = (lvl) => (...a) => { if (LEVELS[lvl] <= current) console[lvl === 'debug' ? 'log' : lvl](`[${lvl.toUpperCase()}]`, ...a); };
module.exports = { error: log('error'), warn: log('warn'), info: log('info'), debug: log('debug') };
