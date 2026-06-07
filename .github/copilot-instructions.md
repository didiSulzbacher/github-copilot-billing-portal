# GitHub Copilot Instructions — Copilot Billing Portal

## Project overview

This is a read-only billing dashboard for GitHub Copilot. It reads live data from the GitHub REST API via a Node/Express backend proxy and displays it in a React frontend.

## Critical security rule

**Never write GitHub API calls in the frontend.** The `GITHUB_TOKEN` is a server-side secret. All GitHub calls go through `backend/routes/billing.js`. The frontend fetches from `/api/*` only. Violating this would expose the token to the browser.

## Stack

- **Backend**: Node 20, Express, no ORM, no database — stateless except for the in-memory cache in `backend/cache.js`.
- **Frontend**: React 18, Recharts v3, Vite. No state management library — plain `useState`/`useEffect`.
- **No TypeScript** — plain JavaScript throughout.

## Code style

- No comments except where the WHY is non-obvious (e.g. the promo-window date check in `credits.js`).
- No mock data anywhere in the shipped build — every panel reads live from `/api/*`.
- Parse GitHub API responses defensively by field name, never by array index or position.
- Every UI panel must handle three states: loading, error, and empty data.
- Currency: always format USD with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`.

## GitHub API conventions

- Base URL: `https://api.github.com`
- Required header on every request: `X-GitHub-Api-Version: 2026-03-10`
- Auth header: `Authorization: Bearer ${token}`
- Accept header: `application/vnd.github+json`
- This portal targets the **AI Credits billing model** (post-June 1, 2026). Do not use `premium_request` endpoints as live metrics — they are legacy (pre-June 2026) only.

## AI Credits business logic

Located in `frontend/src/credits.js`:
- Promo window (June 1 – Sept 1, 2026): **3,000 credits/seat/month**
- Standard rate: **1,900 credits/seat/month**
- 1 AI Credit = **$0.01 USD**
- Change `PROMO_END` in that file if the promotional period is extended — nowhere else.

## Adding backend routes

Use the `githubFetch(url, cacheKey)` helper in `backend/routes/billing.js` — it handles caching, auth headers, and error propagation in one call.

## Environment variables

| Variable | Where used | Notes |
|---|---|---|
| `GITHUB_TOKEN` | Backend only (`backend/routes/billing.js`) | Never touch in frontend code |
| `GITHUB_ORG` | Backend only — surfaced via `GET /api/config` (org name only, never the token) | |
| `PORT` | Backend server port (default 3001) | |
| `VITE_DEMO` | Frontend build only (`frontend/src/api.js`) | Set to `true` in `frontend/.env.local` for mock data; never set in production |

## Demo mode

When `VITE_DEMO=true` (set in `frontend/.env.local`, which is gitignored), `api.js` imports from `frontend/src/mockData.js` instead of calling the backend. This lets the UI be developed and previewed without a real GitHub token.

Rules for working with demo mode:
- All mock data lives in `mockData.js` — do not scatter inline fixtures elsewhere.
- `VITE_DEMO` is a Vite build-time constant; it is `undefined` in production unless explicitly set.
- Never commit `frontend/.env.local` or any file that sets `VITE_DEMO=true`.
- When adding a new API call, add both a real fetch path and a mock branch in `api.js`, and add the corresponding mock fixture to `mockData.js`.

## What this portal must never do

- Issue non-GET requests to the GitHub API.
- Modify seats, settings, or any GitHub resource.
- Expose `GITHUB_TOKEN` in any response, log, or client-side variable.
- Hard-code the org name or token.
