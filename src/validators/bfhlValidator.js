/**
 * Request validation for POST /bfhl. Enforces exactly one valid key,
 * correct data types, and safe limits. Throws ApiError on failure.
 */

const { ApiError } = require('../utils/errors');
const {
  VALID_KEYS,
  FIBONACCI_MAX,
  ARRAY_MAX_LENGTH,
  LCM_HCF_MIN_LENGTH,
} = require('../utils/constants');

/**
 * Returns true if value is a positive integer (1, 2, 3, ...).
 * Rejects 0, negatives, floats, and non-numbers.
 * @param {*} value - Value to check
 * @returns {boolean}
 */
function isPositiveInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

/**
 * Returns true if arr is an array of positive integers.
 * @param {*} arr - Value to check
 * @returns {boolean}
 */
function isPositiveIntegerArray(arr) {
  if (!Array.isArray(arr)) return false;
  if (arr.length === 0) return false;
  for (let i = 0; i < arr.length; i++) {
    if (!isPositiveInteger(arr[i])) return false;
  }
  return true;
}

/**
 * Validates POST /bfhl body: must be object with exactly one key from VALID_KEYS.
 * Does not validate key-specific value types; that is done in validateByKey.
 * @param {object} body - Parsed JSON body (must be plain object)
 * @returns {{ key: string, value: * }} The single allowed key and its value
 * @throws {ApiError} 400 when zero keys, multiple keys, or invalid key name
 */
function validateBodyKeys(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object');
  }
  const keys = Object.keys(body);
  if (keys.length === 0) {
    throw new ApiError(400, 'Request body must contain exactly one of: fibonacci, prime, lcm, hcf, AI');
  }
  if (keys.length > 1) {
    throw new ApiError(400, 'Request body must contain exactly one key');
  }
  const key = keys[0];
  if (!VALID_KEYS.includes(key)) {
    throw new ApiError(400, 'Invalid key. Allowed: fibonacci, prime, lcm, hcf, AI');
  }
  return { key, value: body[key] };
}

/**
 * Validates value for the given key and returns sanitized input for the service.
 * Enforces types and limits. No recursion.
 * @param {string} key - One of fibonacci, prime, lcm, hcf, AI
 * @param {*} value - Raw value from request
 * @returns {{ key: string, value: * }} Validated key and value for service layer
 * @throws {ApiError} 400 for invalid type or limits
 */
function validateByKey(key, value) {
  if (key === 'fibonacci') {
    if (!isPositiveInteger(value)) {
      throw new ApiError(400, 'fibonacci must be a positive integer');
    }
    if (value > FIBONACCI_MAX) {
      throw new ApiError(400, `fibonacci must be at most ${FIBONACCI_MAX}`);
    }
    return { key, value };
  }

  if (key === 'prime') {
    if (!isPositiveIntegerArray(value)) {
      throw new ApiError(400, 'prime must be an array of positive integers');
    }
    if (value.length > ARRAY_MAX_LENGTH) {
      throw new ApiError(400, `prime array length must be at most ${ARRAY_MAX_LENGTH}`);
    }
    return { key, value };
  }

  if (key === 'lcm') {
    if (!isPositiveIntegerArray(value)) {
      throw new ApiError(400, 'lcm must be an array of positive integers');
    }
    if (value.length < LCM_HCF_MIN_LENGTH) {
      throw new ApiError(400, `lcm array must have at least ${LCM_HCF_MIN_LENGTH} elements`);
    }
    if (value.length > ARRAY_MAX_LENGTH) {
      throw new ApiError(400, `lcm array length must be at most ${ARRAY_MAX_LENGTH}`);
    }
    return { key, value };
  }

  if (key === 'hcf') {
    if (!isPositiveIntegerArray(value)) {
      throw new ApiError(400, 'hcf must be an array of positive integers');
    }
    if (value.length < LCM_HCF_MIN_LENGTH) {
      throw new ApiError(400, `hcf array must have at least ${LCM_HCF_MIN_LENGTH} elements`);
    }
    if (value.length > ARRAY_MAX_LENGTH) {
      throw new ApiError(400, `hcf array length must be at most ${ARRAY_MAX_LENGTH}`);
    }
    return { key, value };
  }

  if (key === 'AI') {
    if (typeof value !== 'string') {
      throw new ApiError(400, 'AI must be a string');
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new ApiError(400, 'AI question cannot be empty');
    }
    return { key, value: trimmed };
  }

  throw new ApiError(400, 'Invalid key');
}

/**
 * Full validation: body keys + key-specific value. Call after JSON parse.
 * @param {object} body - Parsed request body
 * @returns {{ key: string, value: * }} Validated key and value
 * @throws {ApiError} 400 on any validation failure
 */
function validateBfhlRequest(body) {
  const { key, value } = validateBodyKeys(body);
  return validateByKey(key, value);
}

module.exports = {
  validateBfhlRequest,
  isPositiveInteger,
  isPositiveIntegerArray,
};
