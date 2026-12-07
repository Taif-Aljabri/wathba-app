const path = require('path');
const express = require('express');
const routes = require('./routes');
const { slowRequestLogger, apiNotFound, errorHandler } = require('./middleware/errors');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

/** Builds the Express app (separate from listen() so tests can start it on any port). */
function build() {
  const app = express();
  app.use(express.json({ limit: '200kb' }));

  app.use('/api', slowRequestLogger, routes, apiNotFound);
  app.use(errorHandler);

  app.use(express.static(PUBLIC_DIR));
  app.use((req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html'))); // single-page app fallback
  return app;
}

module.exports = { build };
