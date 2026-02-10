/**
 * Business logic for POST /bfhl: fibonacci, prime, lcm, hcf, and AI (Groq).
 * All math is iterative; no recursion. AI uses one Groq chat completion with timeout.
 */

const {
  AI_TIMEOUT_MS,
  AI_INPUT_MAX_LENGTH,
} = require('../utils/constants');
const { ApiError } = require('../utils/errors');

/** Groq chat completions endpoint (OpenAI-compatible). */
const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions';

/** Model used for single-word / short answers. */
const GROQ_MODEL = 'llama-3.1-8b-instant';

/**
 * First n Fibonacci numbers: F0=0, F1=1, then F(i)=F(i-1)+F(i-2). Iterative.
 * @param {number} n - Count of elements (positive integer, already validated <= 100)
 * @returns {number[]} Array of n Fibonacci numbers
 */
function fibonacci(n) {
  const out = [];
  if (n <= 0) return out;
  let a = 0;
  let b = 1;
  out.push(a);
  if (n === 1) return out;
  out.push(b);
  for (let i = 2; i < n; i++) {
    const next = a + b;
    out.push(next);
    a = b;
    b = next;
  }
  return out;
}

/**
 * Checks if a positive integer is prime (no recursion, trial division).
 * @param {number} x - Positive integer
 * @returns {boolean}
 */
function isPrime(x) {
  if (x < 2) return false;
  if (x === 2) return true;
  if (x % 2 === 0) return false;
  const limit = Math.floor(Math.sqrt(x));
  for (let d = 3; d <= limit; d += 2) {
    if (x % d === 0) return false;
  }
  return true;
}

/**
 * Filters array to only prime numbers. Duplicates and order preserved.
 * @param {number[]} arr - Array of positive integers
 * @returns {number[]} Primes only
 */
function primesFromArray(arr) {
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    if (isPrime(arr[i])) out.push(arr[i]);
  }
  return out;
}

/**
 * GCD of two positive integers (Euclidean algorithm, iterative).
 * @param {number} a - Positive integer
 * @param {number} b - Positive integer
 * @returns {number} GCD(a, b)
 */
function gcd(a, b) {
  let x = a;
  let y = b;
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

/**
 * LCM of two positive integers. LCM(a,b) = (a*b)/GCD(a,b).
 * @param {number} a - Positive integer
 * @param {number} b - Positive integer
 * @returns {number} LCM(a, b)
 */
function lcmTwo(a, b) {
  return Math.floor((a * b) / gcd(a, b));
}

/**
 * LCM of entire array. Iterative: result = LCM(result, arr[i]).
 * @param {number[]} arr - Array of positive integers (length >= 2, validated)
 * @returns {number} LCM of all elements
 */
function lcm(arr) {
  let result = arr[0];
  for (let i = 1; i < arr.length; i++) {
    result = lcmTwo(result, arr[i]);
  }
  return result;
}

/**
 * HCF (GCD) of entire array. Iterative: result = GCD(result, arr[i]).
 * @param {number[]} arr - Array of positive integers (length >= 2, validated)
 * @returns {number} HCF of all elements
 */
function hcf(arr) {
  let result = arr[0];
  for (let i = 1; i < arr.length; i++) {
    result = gcd(result, arr[i]);
  }
  return result;
}

/**
 * Sanitizes user input for AI: trim, length cap, strip control chars.
 * @param {string} input - Raw question string
 * @returns {string} Sanitized string
 */
function sanitizeAiInput(input) {
  let s = typeof input === 'string' ? input : String(input);
  s = s.trim();
  if (s.length > AI_INPUT_MAX_LENGTH) {
    s = s.slice(0, AI_INPUT_MAX_LENGTH);
  }
  return s.replace(/[\x00-\x1F\x7F]/g, '');
}

/**
 * Extracts a single-word (or short) answer from Groq response text.
 * Takes first alphanumeric token, or last token if first is a stop word; numbers allowed.
 * @param {string} text - Raw content from chat completion
 * @returns {string|null} One word/number or null
 */
function extractSingleWordAnswer(text) {
  if (text == null || typeof text !== 'string') return null;
  const t = text.trim().replace(/\s+/g, ' ');
  if (!t) return null;
  const tokens = t.split(/[\s.,;:!?()\[\]{}"']+/).filter((w) => w.length > 0);
  const words = tokens.filter((w) => /^[A-Za-z0-9]+$/.test(w));
  if (words.length === 0) {
    const m = t.match(/[A-Za-z0-9]+/);
    return m ? m[0] : null;
  }
  const stop = new Set([
    'the', 'a', 'an', 'is', 'are', 'of', 'in', 'to', 'it', 'answer', 'answers',
    'approximately', 'about', 'around', 'roughly', 'there',
  ]);
  for (let i = words.length - 1; i >= 0; i--) {
    const w = words[i];
    if (/^\d+$/.test(w)) return w;
    if (!stop.has(w.toLowerCase())) return w;
  }
  const last = words[words.length - 1];
  if (last) return last;
  const first = words[0];
  return first || null;
}

/**
 * Calls Groq chat completions once. Returns a single-word (or short) answer.
 * Uses fetch + AbortController for timeout. No retries.
 * @param {string} question - Sanitized user question
 * @returns {Promise<string>} Single-word answer
 * @throws {ApiError} 502 if key missing, timeout, or API failure
 */
async function callGroq(question) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim() === '') {
    throw new ApiError(502, 'AI service not configured');
  }
  const sanitized = sanitizeAiInput(question);
  if (sanitized.length === 0) {
    throw new ApiError(400, 'AI question cannot be empty');
  }

  const body = JSON.stringify({
    model: GROQ_MODEL,
    messages: [
      {
        role: 'system',
        content: 'You answer very briefly. For any question, reply with only the single-word or single-number answer. No explanation, no period, no extra words. Examples: "Mumbai", "195", "Modi".',
      },
      {
        role: 'user',
        content: sanitized,
      },
    ],
    max_tokens: 30,
    temperature: 0.2,
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  let res;
  try {
    res = await fetch(GROQ_CHAT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new ApiError(502, 'AI request timed out');
    }
    console.error('[Groq]', err.message || err);
    throw new ApiError(502, 'AI service temporarily unavailable');
  }
  clearTimeout(timeoutId);

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    console.error('[Groq]', res.status, errText.slice(0, 200));
    throw new ApiError(502, 'AI service temporarily unavailable');
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new ApiError(502, 'AI returned invalid response');
  }

  let rawContent = data?.choices?.[0]?.message?.content;
  if (Array.isArray(rawContent)) {
    rawContent = rawContent[0]?.text ?? rawContent[0];
  }
  const text = typeof rawContent === 'string' ? rawContent : rawContent != null ? String(rawContent) : '';
  let word = extractSingleWordAnswer(text);
  if (!word && text) {
    const oneLine = text.trim().split(/\n/)[0].trim().replace(/[.,;:!?]+$/, '');
    if (oneLine.length <= 50 && /^[A-Za-z0-9\s]+$/.test(oneLine)) {
      const parts = oneLine.split(/\s+/).filter((w) => /^[A-Za-z0-9]+$/.test(w));
      word = parts[parts.length - 1] || parts[0] || null;
    }
  }
  if (!word) {
    console.error('[Groq] No answer extracted. Raw:', text.slice(0, 300));
    throw new ApiError(502, 'AI returned no valid answer');
  }
  return word;
}

/**
 * Dispatches to the right handler by key and returns result. AI path is async.
 * @param {string} key - One of fibonacci, prime, lcm, hcf, AI
 * @param {*} value - Validated value (number, array, or string)
 * @returns {Promise<*|number|number[]|string>} Result for response data
 */
async function handleBfhl(key, value) {
  if (key === 'fibonacci') return fibonacci(value);
  if (key === 'prime') return primesFromArray(value);
  if (key === 'lcm') return lcm(value);
  if (key === 'hcf') return hcf(value);
  if (key === 'AI') return callGroq(value);
  throw new ApiError(400, 'Invalid key');
}

module.exports = {
  fibonacci,
  isPrime,
  primesFromArray,
  lcm,
  hcf,
  callGroq,
  handleBfhl,
  sanitizeAiInput,
  extractFirstWord: extractSingleWordAnswer,
};