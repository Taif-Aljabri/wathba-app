const config = require('../config');

/** Logs API requests slower than the configured threshold (helps spot a distant database). */
function slowRequestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    if (ms > config.slowRequestMs) console.warn(`بطيء: ${req.method} ${req.originalUrl} ${ms}ms`);
  });
  next();
}

const apiNotFound = (req, res) => res.status(404).json({ error: 'غير موجود' });

/** Final error handler: known HttpErrors keep their message, anything else is a 500. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'حدث خطأ في الخادم' });
}

module.exports = { slowRequestLogger, apiNotFound, errorHandler };
