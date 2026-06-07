const express = require('express');
const cache = require('../cache');

const router = express.Router();

const GITHUB_API = 'https://api.github.com';
// Always pin the API version header as required by GitHub
const API_VERSION = '2026-03-10';
// Cache billing responses for 10 minutes to stay under REST rate limits
const CACHE_TTL_MS = 10 * 60 * 1000;

function getToken() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    const err = new Error('GITHUB_TOKEN environment variable is not configured on the server');
    err.status = 500;
    throw err;
  }
  return token;
}

function getOrg(req) {
  return (req.query.org || process.env.GITHUB_ORG || '').trim();
}

function validateYearMonth(year, month) {
  if (year && !/^\d{4}$/.test(year)) throw Object.assign(new Error('Invalid year'), { status: 400 });
  if (month && !/^(0?[1-9]|1[0-2])$/.test(month)) throw Object.assign(new Error('Invalid month'), { status: 400 });
}

function githubHeaders() {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${getToken()}`,
    'X-GitHub-Api-Version': API_VERSION,
  };
}

async function githubFetch(url, cacheKey) {
  const hit = cache.get(cacheKey);
  if (hit !== null) return hit;

  const res = await fetch(url, { headers: githubHeaders() });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.error(`GitHub API error ${res.status}: ${body}`);
    const err = new Error(`GitHub API request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  cache.set(cacheKey, data, CACHE_TTL_MS);
  return data;
}

// Return the configured org name so the frontend can display it.
// The token itself is never sent to the client.
router.get('/config', (_req, res) => {
  res.json({ org: process.env.GITHUB_ORG || '' });
});

// Seat count, plan, and feature policy flags
// GET /orgs/{org}/copilot/billing
router.get('/billing/summary', async (req, res) => {
  try {
    const org = getOrg(req);
    if (!org) return res.status(400).json({ error: 'org query param or GITHUB_ORG env var is required' });

    const data = await githubFetch(
      `${GITHUB_API}/orgs/${encodeURIComponent(org)}/copilot/billing`,
      `billing_summary:${org}`
    );
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Per-seat detail including last_activity_at (paginated, fetches all pages)
// GET /orgs/{org}/copilot/billing/seats
router.get('/billing/seats', async (req, res) => {
  try {
    const org = getOrg(req);
    if (!org) return res.status(400).json({ error: 'org is required' });

    const cacheKey = `billing_seats:${org}`;
    const hit = cache.get(cacheKey);
    if (hit !== null) return res.json(hit);

    let allSeats = [];
    let page = 1;
    const perPage = 100;
    const MAX_PAGES = 50;

    while (true) {
      if (page > MAX_PAGES) throw Object.assign(new Error('Seat pagination exceeded limit'), { status: 500 });

      const url =
        `${GITHUB_API}/orgs/${encodeURIComponent(org)}/copilot/billing/seats` +
        `?per_page=${perPage}&page=${page}`;

      const ghRes = await fetch(url, { headers: githubHeaders() });
      if (!ghRes.ok) {
        const body = await ghRes.text().catch(() => '');
        console.error(`GitHub API error ${ghRes.status}: ${body}`);
        const err = new Error(`GitHub API request failed (${ghRes.status})`);
        err.status = ghRes.status;
        throw err;
      }

      const data = await ghRes.json();
      const batch = Array.isArray(data.seats) ? data.seats : [];
      allSeats = allSeats.concat(batch);

      if (batch.length < perPage) break;
      page++;
    }

    const result = { total_seats: allSeats.length, seats: allSeats };
    cache.set(cacheKey, result, CACHE_TTL_MS);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// AI-credit usage broken down by model — the primary spend metric
// GET /organizations/{org}/settings/billing/ai_credit/usage
router.get('/billing/ai-credits', async (req, res) => {
  try {
    const org = getOrg(req);
    if (!org) return res.status(400).json({ error: 'org is required' });

    const { year, month } = req.query;
    validateYearMonth(year, month);
    const params = new URLSearchParams();
    if (year) params.set('year', year);
    if (month) params.set('month', month);
    const qs = params.toString();

    const data = await githubFetch(
      `${GITHUB_API}/organizations/${encodeURIComponent(org)}/settings/billing/ai_credit/usage${qs ? `?${qs}` : ''}`,
      `ai_credits:${org}:${year}:${month}`
    );
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// All-SKU spend rollup — catches Actions-minute spend from Copilot code review
// GET /organizations/{org}/settings/billing/usage/summary
router.get('/billing/sku-rollup', async (req, res) => {
  try {
    const org = getOrg(req);
    if (!org) return res.status(400).json({ error: 'org is required' });

    const { year, month } = req.query;
    validateYearMonth(year, month);
    const params = new URLSearchParams();
    if (year) params.set('year', year);
    if (month) params.set('month', month);
    const qs = params.toString();

    const data = await githubFetch(
      `${GITHUB_API}/organizations/${encodeURIComponent(org)}/settings/billing/usage/summary${qs ? `?${qs}` : ''}`,
      `sku_rollup:${org}:${year}:${month}`
    );
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Legacy premium-request data (pre-June 2026 historical view only)
// Exposed behind an explicit "Historical" toggle in the UI
router.get('/billing/historical', async (req, res) => {
  try {
    const org = getOrg(req);
    if (!org) return res.status(400).json({ error: 'org is required' });

    const { year, month } = req.query;
    validateYearMonth(year, month);
    const params = new URLSearchParams();
    if (year) params.set('year', year);
    if (month) params.set('month', month);
    const qs = params.toString();

    const data = await githubFetch(
      `${GITHUB_API}/organizations/${encodeURIComponent(org)}/settings/billing/premium_request/usage${qs ? `?${qs}` : ''}`,
      `historical:${org}:${year}:${month}`
    );
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
