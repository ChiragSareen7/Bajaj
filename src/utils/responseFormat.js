/**
 * Standard response shapes for success and error.
 * Ensures all API responses conform to the mandated structure.
 */

const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || 'chirag1167.be23@chitkarauniversity.edu.in';

/**
 * Builds the mandatory success response object.
 * @param {*} data - Response payload (array, number, string, etc.)
 * @returns {object} { is_success, official_email, data }
 */
function successResponse(data) {
  return {
    is_success: true,
    official_email: OFFICIAL_EMAIL,
    data,
  };
}

/**
 * Builds the mandatory error response object.
 * @param {string} message - Human-readable error message
 * @returns {object} { is_success, error }
 */
function ERROR_RESPONSE(message) {
  return {
    is_success: false,
    error: message,
  };
}

module.exports = {
  OFFICIAL_EMAIL,
  successResponse,
  ERROR_RESPONSE,
};
