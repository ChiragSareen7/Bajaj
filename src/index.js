/**
 * Entry point. Starts HTTP server on process.env.PORT for Render/Railway/Vercel.
 * Loads .env in development so GROQ_API_KEY is available when set in .env.
 */

require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.PORT) || 3000;

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const server = app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

module.exports = server;
