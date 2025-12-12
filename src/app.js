const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { createStore } = require('./store');
const { createApiRouter } = require('./routes');

function createApp() {
  const app = express();

  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  const store = createStore();

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api', createApiRouter({ store }));

  // Basic error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = Number(err?.status ?? 500);
    const message = typeof err?.message === 'string' ? err.message : 'Internal Server Error';
    res.status(status).json({ error: { message } });
  });

  return app;
}

module.exports = { createApp };
