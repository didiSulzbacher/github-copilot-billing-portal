# GitHub Copilot Billing Portal

**Stack:** Node 20 + Express (backend proxy) · React 18 + Recharts (frontend) · Docker (single-container deploy)

A read-only dashboard that displays live GitHub Copilot billing data for your organization: seat utilization, AI-credit consumption by model, total spend, and a full all-SKU rollup that captures Actions-minute spend from Copilot Code Review.

> Built against GitHub's **usage-based (AI Credits) billing model** introduced June 1, 2026.

---

## Security model

The GitHub personal access token lives **only on the backend**. The frontend never receives or stores it — all GitHub API calls are proxied through the Express server. See [`SETUP.md`](SETUP.md) for the token setup guide.

---

## Prerequisites

- Node 20 LTS (or Docker)
- A GitHub organization owner account (to create the token — see `SETUP.md`)

---

## Run locally (development)

### 1. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and fill in GITHUB_TOKEN and GITHUB_ORG
```

### 3. Start the backend

```bash
cd backend
npm run dev        # node --watch server.js (Node 18+ built-in watch)
```

The backend listens on **http://localhost:3001**.

### 4. Start the frontend dev server

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** — Vite proxies `/api/*` to the backend automatically.

---

## Run in Docker (production)

```bash
cp .env.example .env
# Fill in GITHUB_TOKEN and GITHUB_ORG in .env

docker compose up --build
```

Open **http://localhost:3001** — the backend serves the built frontend at the same origin.

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GITHUB_TOKEN` | Yes | Fine-grained PAT with Organization > Administration: Read |
| `GITHUB_ORG` | Yes | GitHub organization login name (e.g. `acme-corp`) |
| `PORT` | No | Backend port (default `3001`) |
| `FRONTEND_ORIGIN` | No | Allowed CORS origin in dev (default `http://localhost:5173`) |

---

## Features

| Widget | GitHub API used |
|---|---|
| Header summary (seats, spend, allowance progress, projection) | `/orgs/{org}/copilot/billing` + AI credit usage |
| Spend by model — table + horizontal bar chart | `/organizations/{org}/settings/billing/ai_credit/usage` |
| All-SKU rollup (captures Actions spend from Copilot Code Review) | `/organizations/{org}/settings/billing/usage/summary` |
| Seat utilization + inactive seat flagging | `/orgs/{org}/copilot/billing/seats` |
| Period selector (month/year, 24-month lookback limit) | query param on all billing endpoints |
| Historical (pre-June 2026) toggle — legacy premium-request data | `/organizations/{org}/settings/billing/premium_request/usage` |

---

## AI Credits allowance logic

Located in [`frontend/src/credits.js`](frontend/src/credits.js):

- **June 1 – September 1, 2026 (promo window):** 3,000 credits/seat/month  
- **All other periods:** 1,900 credits/seat/month  
- 1 AI Credit = $0.01 USD  

Both thresholds are named constants with a single date-range check. Edit `PROMO_END` in `credits.js` if the promotional window is extended.

---

## API caching

All GitHub API responses are cached server-side for **10 minutes** (configurable in `backend/cache.js`). The frontend shows a "data as of HH:MM:SS" timestamp so users know when data was last refreshed.
