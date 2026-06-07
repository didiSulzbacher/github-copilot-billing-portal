# Copilot Billing Portal — Claude Code Context

## Stack

| Layer | Technology |
|---|---|
| Backend | Node 20 + Express (`backend/`) |
| Frontend | React 18 + Recharts v3 + Vite (`frontend/`) |
| Deploy | Single Docker container (`Dockerfile`, `docker-compose.yml`) |

## How to run locally

```bash
# Terminal 1 — backend (port 3001)
cd backend && npm install && npm run dev

# Terminal 2 — frontend dev server (port 5173, proxies /api/* to backend)
cd frontend && npm install && npm run dev
```

Environment variables live in `.env` (gitignored). Copy `.env.example` and fill in `GITHUB_TOKEN` and `GITHUB_ORG`.

## Architecture — important invariant

**The GitHub token never reaches the browser.** All GitHub API calls are proxied through `backend/routes/billing.js`. The frontend only calls `/api/*` on the same origin. Do not add any `api.github.com` fetch calls to frontend code.

## Key files

| File | Purpose |
|---|---|
| `backend/routes/billing.js` | All GitHub API proxy routes + caching |
| `backend/cache.js` | In-memory TTL cache (10 min default) |
| `frontend/src/credits.js` | Promo/standard credit allowance constants — **edit here** if the promotional window changes |
| `frontend/src/api.js` | Frontend API client (calls `/api/*` only); reads `VITE_DEMO` to switch to mock data |
| `frontend/src/mockData.js` | Realistic mock responses used exclusively in demo mode |
| `frontend/src/App.jsx` | Root component, period selector state, parallel data fetching |
| `frontend/src/components/HeaderSummary.jsx` | Allowance math, progress bar, projection |

## Demo mode (no token required)

Create `frontend/.env.local` (gitignored) with:

```
VITE_DEMO=true
```

Then start the frontend dev server normally. All API calls return mock data from `frontend/src/mockData.js` — no backend or GitHub token needed. Delete the file to return to live mode.

`VITE_DEMO` is a Vite build-time variable. It is only ever `true` when you explicitly set it in `.env.local`; it is `undefined` (falsy) in every other environment including production Docker builds.

## Business logic

### AI Credits allowance (in `frontend/src/credits.js`)
- **Promo window** June 1 – Sept 1, 2026: **3,000 credits / seat / month**
- **Standard**: **1,900 credits / seat / month**
- 1 AI Credit = $0.01 USD
- To extend the promo: change `PROMO_END` in `credits.js` — one constant, one place.

### GitHub API version header
Every request must include `X-GitHub-Api-Version: 2026-03-10`. This is set once in `backend/routes/billing.js:githubHeaders()`.

### Legacy endpoint
`premium_request/usage` is the **pre-June 2026** model. It is exposed only behind an explicitly labeled "Historical" toggle in the UI. Do not use it as a live metric.

## Adding a new API route

1. Add a route in `backend/routes/billing.js` — use `githubFetch(url, cacheKey)` to get caching for free.
2. Add a corresponding fetch function in `frontend/src/api.js`.
3. Never call `api.github.com` from the frontend.

## Testing the backend manually

```bash
curl http://localhost:3001/api/billing/summary
curl http://localhost:3001/api/billing/ai-credits?year=2026&month=6
curl http://localhost:3001/api/billing/seats
curl http://localhost:3001/api/billing/sku-rollup?year=2026&month=6
```

## Build for production

```bash
cd frontend && npm run build        # outputs to frontend/dist/
cd ../backend && NODE_ENV=production node server.js   # serves dist/ + /api/*
# or:
docker compose up --build
```
