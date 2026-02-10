/**
 * Central constants for BFHL API: allowed keys, limits, and config.
 * Single source of truth for validation and business rules.
 */

/** Allowed top-level keys in POST /bfhl request body (exactly one required). */
const VALID_KEYS = Object.freeze(['fibonacci', 'prime', 'lcm', 'hcf', 'AI']);

/** Maximum length for Fibonacci series. */
const FIBONACCI_MAX = 100;

/** Maximum array length for prime, lcm, hcf. */
const ARRAY_MAX_LENGTH = 1000;

/** Minimum array length for lcm and hcf. */
const LCM_HCF_MIN_LENGTH = 2;

/** AI (Groq) request timeout in milliseconds. */
const AI_TIMEOUT_MS = 15000;

/** Maximum length of user input string sent to AI (sanitization). */
const AI_INPUT_MAX_LENGTH = 2000;

module.exports = {
  VALID_KEYS,
  FIBONACCI_MAX,
  ARRAY_MAX_LENGTH,
  LCM_HCF_MIN_LENGTH,
  AI_TIMEOUT_MS,
  AI_INPUT_MAX_LENGTH,
};
