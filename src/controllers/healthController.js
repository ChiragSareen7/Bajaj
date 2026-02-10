/**
 * Controller for GET /health. Returns server liveness and official email.
 */

const { OFFICIAL_EMAIL } = require('../utils/responseFormat');

/**
 * Sends HTTP 200 with mandated health response (no data field).
 * @param {object} req - Express request (unused)
 * @param {object} res - Express response
 */
function getHealth(req, res) {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
  });
}

module.exports = {
  getHealth,
};
