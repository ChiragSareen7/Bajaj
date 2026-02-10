/**
 * Custom errors and centralized error-handling middleware.
 * Ensures consistent API error format and no stack traces in responses.
 */

const { ERROR_RESPONSE } = require('./responseFormat');

/**
 * Base API error with HTTP status and message.
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Human-readable error message
 */
function ApiError(statusCode, message) {
  this.statusCode = statusCode;
  this.message = message;
  this.name = 'ApiError';
}
ApiError.prototype = Object.create(Error.prototype);

/**
 * Sends standardized error response and prevents stack traces from leaking.
 * @param {Error} err - Caught error (may be ApiError or generic)
 * @param {object} res - Express response object
 */
function sendErrorResponse(err, res) {
  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const message = err.message && typeof err.message === 'string' ? err.message : 'Internal server error';
  res.status(statusCode).json(ERROR_RESPONSE(message));
}

/**
 * Express error-handling middleware. Must be registered after routes.
 * Maps JSON parse errors to 400 with clear message; no stack traces.
 * @param {Error} err - Error object (e.g. SyntaxError from express.json())
 * @param {object} req - Express request
 * @param {object} res - Express response
 * @param {Function} next - Next middleware (unused, required by Express signature)
 */
function errorHandler(err, req, res, next) {
  const isJsonParseError = err instanceof SyntaxError && (err.status === 400 || err.statusCode === 400);
  if (isJsonParseError) {
    return res.status(400).json(ERROR_RESPONSE('Invalid JSON'));
  }
  sendErrorResponse(err, res);
}

module.exports = {
  ApiError,
  sendErrorResponse,
  errorHandler,
};
