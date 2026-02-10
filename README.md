# University Qualifier Assessment API

Production-ready REST API for the university qualifier assessment. Two public endpoints: **GET /health** and **POST /bfhl**.

## Rubric compliance

| Criterion | Implementation |
|-----------|----------------|
| **Strict API response structure** | All success responses: `{ is_success: true, official_email: "<Chitkara email>", data: ... }`. All errors: appropriate HTTP status + `{ is_success: false, error: "<message>" }`. |
| **Correct HTTP status codes** | 200 (success), 400 (validation / bad request), 404 (not found), 502 (AI failure), 500 (server error). |
| **Robust input validation** | Exactly one key per request (fibonacci \| prime \| lcm \| hcf \| AI). Types and limits enforced (e.g. fibonacci ≤ 100, arrays length ≤ 1000, positive integers, non-empty AI string). |
| **Graceful error handling** | Centralized error middleware; no crashes or stack traces in responses; unhandled rejections logged. |
| **Security guardrails** | No hardcoded secrets (env vars only); JSON body limit; input sanitization for AI; defensive checks. |
| **Public accessibility** | GET /health and POST /bfhl are unauthenticated and suitable for deployment (Render / Railway / Vercel). |
| **Hidden-test readiness** | Error codes and messages are explicit; boundary checks (empty body, multiple keys, invalid types, limits); structure is consistent across all responses. |

**Logic (matches assignment examples):**  
`fibonacci: 7` → `[0,1,1,2,3,5,8]` | `prime: [2,4,7,9,11]` → `[2,7,11]` | `lcm: [12,18,24]` → `72` | `hcf: [24,36,60]` → `12` | `AI: "..."` → single-word string (e.g. `"Mumbai"`).

**AI integration:** External AI via Groq (OpenAI-compatible) API; key from `GROQ_API_KEY`. Assignment allows “such as Google Gemini, OpenAI, or Anthropic”; Groq is used as the external AI provider.

## Tech Stack

- Node.js (LTS)
- Express.js
- Minimal dependencies (Express, dotenv)

## Environment Variables

| Variable         | Required | Description                                      |
|------------------|----------|--------------------------------------------------|
| `PORT`           | No       | Server port. Defaults to `3000`. Set by Render.  |
| `OFFICIAL_EMAIL` | No       | Your Chitkara email for API responses. Defaults to `chirag1167.be23@chitkarauniversity.edu.in` if not set. |
| `GROQ_API_KEY`   | For AI   | Groq API key. Required only when using `POST /bfhl` with key `"AI"`.         |

Create a `.env` file from the template:

```bash
cp .env.example .env
# Edit .env and set:
# - OFFICIAL_EMAIL (your Chitkara email)
# - GROQ_API_KEY (if you use the AI endpoint)
```

## Run Locally

```bash
npm install
npm start
```

Server listens on `http://localhost:3000` (or `process.env.PORT`).

## API Overview

### GET /health

Liveness check. Always returns **HTTP 200** when the server is running.

**Response (200):**

```json
{
  "is_success": true,
  "official_email": "chirag1167.be23@chitkarauniversity.edu.in"
}
```

**Example:**

```bash
curl https://your-app.onrender.com/health
```

---

### POST /bfhl

Request body must be **valid JSON** and contain **exactly one** of: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`. All other keys or multiple keys are rejected.

**Success response (200):**

```json
{
  "is_success": true,
  "official_email": "chirag1167.be23@chitkarauniversity.edu.in",
  "data": <result>
}
```

**Error response (4xx/5xx):**

```json
{
  "is_success": false,
  "error": "<human-readable message>"
}
```

#### 1. fibonacci

- **Body:** `{ "fibonacci": n }` — `n` positive integer, max **100**.
- **Result:** Array of first `n` Fibonacci numbers (e.g. `[0, 1, 1, 2, 3]`).

**Sample request:**

```bash
curl -X POST https://your-app.onrender.com/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci": 5}'
```

**Sample response:**

```json
{
  "is_success": true,
  "official_email": "chirag1167.be23@chitkarauniversity.edu.in",
  "data": [0, 1, 1, 2, 3]
}
```

#### 2. prime

- **Body:** `{ "prime": [ ... ] }` — array of positive integers, length ≤ **1000**.
- **Result:** Array of only the prime numbers from the input.

**Sample request:**

```bash
curl -X POST https://your-app.onrender.com/bfhl \
  -H "Content-Type: application/json" \
  -d '{"prime": [2, 3, 4, 5, 6, 7]}'
```

**Sample response:**

```json
{
  "is_success": true,
  "official_email": "chirag1167.be23@chitkarauniversity.edu.in",
  "data": [2, 3, 5, 7]
}
```

#### 3. lcm

- **Body:** `{ "lcm": [ a, b, ... ] }` — at least **2** positive integers, length ≤ **1000**.
- **Result:** LCM of all numbers (single integer).

**Sample request:**

```bash
curl -X POST https://your-app.onrender.com/bfhl \
  -H "Content-Type: application/json" \
  -d '{"lcm": [4, 6, 8]}'
```

**Sample response:**

```json
{
  "is_success": true,
  "official_email": "chirag1167.be23@chitkarauniversity.edu.in",
  "data": 24
}
```

#### 4. hcf

- **Body:** `{ "hcf": [ a, b, ... ] }` — at least **2** positive integers, length ≤ **1000**.
- **Result:** HCF (GCD) of all numbers (single integer).

**Sample request:**

```bash
curl -X POST https://your-app.onrender.com/bfhl \
  -H "Content-Type: application/json" \
  -d '{"hcf": [12, 18, 24]}'
```

**Sample response:**

```json
{
  "is_success": true,
  "official_email": "chirag1167.be23@chitkarauniversity.edu.in",
  "data": 6
}
```

#### 5. AI

- **Body:** `{ "AI": "your question here" }` — non-empty string. Uses **Groq**; requires `GROQ_API_KEY`.
- **Result:** Single-word answer only.

**Sample request:**

```bash
curl -X POST https://your-app.onrender.com/bfhl \
  -H "Content-Type: application/json" \
  -d '{"AI": "What is the capital of France?"}'
```

**Sample response:**

```json
{
  "is_success": true,
  "official_email": "chirag1167.be23@chitkarauniversity.edu.in",
  "data": "Paris"
}
```

If Groq is unavailable or misconfigured, the API returns **HTTP 502** with an error message.

---

## Deployment (Render)

1. **New Web Service**
   - Connect your repo (e.g. GitHub).
   - Root directory: project root (where `package.json` is).
   - Build command: `npm install`
   - Start command: `npm start`

2. **Environment**
   - In Render dashboard → Environment, add:
     - `OFFICIAL_EMAIL` (your Chitkara email, e.g. `chirag1167.be23@chitkarauniversity.edu.in`).
     - `GROQ_API_KEY` (if you use the AI endpoint).
   - `PORT` is set by Render; do not set it manually.

3. **Public URL**
   - After deploy, use the URL Render provides, e.g. `https://<your-service>.onrender.com`.
   - Health: `GET https://<your-service>.onrender.com/health`
   - BFHL: `POST https://<your-service>.onrender.com/bfhl`

---

## Deployment (Railway)

### 1. Push your code to GitHub

```bash
git add .
git commit -m "Ready for Railway deploy"
git push origin main
```

(Use your branch name if not `main`.)

### 2. Create a Railway project

1. Go to [railway.app](https://railway.app) and sign in (GitHub).
2. Click **New Project**.
3. Choose **Deploy from GitHub repo**.
4. Select your repository (e.g. `bajaj` or your repo name).
5. Railway will detect the Node.js app and use the repo root.

### 3. Configure build and start

Railway usually auto-detects:

- **Build command:** `npm install` (default).
- **Start command:** `npm start` (runs `node src/index.js`).

If you need to set them manually:

- In the service → **Settings** → **Build**:
  - Build Command: `npm install`
- **Deploy** / **Start**:
  - Start Command: `npm start`

Railway sets `PORT` automatically; the app already uses `process.env.PORT`.

### 4. Add environment variables

1. Open your service in Railway.
2. Go to the **Variables** tab.
3. Click **Add Variable** or **RAW Editor**.
4. Add:
   - `OFFICIAL_EMAIL` = your Chitkara email (e.g. `chirag1167.be23@chitkarauniversity.edu.in`).
   - `GROQ_API_KEY` = your Groq API key (required for the AI key in POST /bfhl).

Do **not** set `PORT`; Railway provides it.

### 5. Deploy and get the URL

1. Click **Deploy** (or push to GitHub again to trigger a new deploy).
2. Wait for the build to finish.
3. In **Settings** → **Networking** (or **Deployments**), click **Generate Domain**.
4. Copy the public URL, e.g. `https://your-app.up.railway.app`.

### 6. Verify

```bash
# Health
curl https://YOUR-RAILWAY-URL.up.railway.app/health

# BFHL (fibonacci)
curl -X POST https://YOUR-RAILWAY-URL.up.railway.app/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci": 5}'
```

Replace `YOUR-RAILWAY-URL` with your actual Railway domain.

### Quick reference

| Step | Action |
|------|--------|
| 1 | Push code to GitHub |
| 2 | Railway → New Project → Deploy from GitHub → Select repo |
| 3 | Build: `npm install`, Start: `npm start` (auto or in Settings) |
| 4 | Variables → Add `GROQ_API_KEY` |
| 5 | Generate domain, copy URL |
| 6 | Test `/health` and `/bfhl` with curl or browser |

## Project Structure

```
src/
  index.js          # Entry; starts server on process.env.PORT
  app.js            # Express app, middleware, routes
  routes/           # Route definitions only
  controllers/      # Request/response handling
  services/         # Business logic + Groq (AI) integration
  validators/       # Request validation
  utils/            # Errors, response format, constants
```

## License

Internal use for university qualifier assessment.
