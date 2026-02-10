/**
 * Express application: JSON parsing, routes, centralized error handling.
 * No stack traces in responses; JSON-only for POST /bfhl.
 */

const express = require('express');
const healthRoutes = require('./routes/healthRoutes');
const bfhlRoutes = require('./routes/bfhlRoutes');
const { errorHandler } = require('./utils/errors');

const app = express();

app.use(express.json({ limit: '64kb' }));

app.use('/health', healthRoutes);
app.use('/bfhl', bfhlRoutes);

const { ERROR_RESPONSE } = require('./utils/responseFormat');
app.use((req, res) => {
  res.status(404).json(ERROR_RESPONSE('Not found'));
});

app.use(errorHandler);

module.exports = app;
