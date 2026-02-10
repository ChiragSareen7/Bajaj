/**
 * Controller for POST /bfhl. Validates body, calls service, returns standardized response.
 */

const { validateBfhlRequest } = require('../validators/bfhlValidator');
const { handleBfhl } = require('../services/bfhlService');
const { successResponse } = require('../utils/responseFormat');
const { ApiError } = require('../utils/errors');

/**
 * Validates request body, runs business logic, sends success or forwards error.
 * Catches promise rejections and passes to next() for centralized error handling.
 * @param {object} req - Express request (req.body must be parsed JSON)
 * @param {object} res - Express response
 * @param {Function} next - Express next (for error middleware)
 */
async function postBfhl(req, res, next) {
  try {
    const body = req.body;
    if (body === undefined) {
      throw new ApiError(400, 'Request body must be valid JSON');
    }
    const { key, value } = validateBfhlRequest(body);
    const data = await handleBfhl(key, value);
    res.status(200).json(successResponse(data));
  } catch (err) {
    next(err);
  }
}

module.exports = {
  postBfhl,
};
