const express = require('express');
const request = require('supertest');

// Set a token before loading the router so getToken() doesn't throw
process.env.GITHUB_TOKEN = 'test-token';
process.env.GITHUB_ORG   = '';

const billingRouter = require('../routes/billing');

function makeApp() {
  const app = express();
  app.use(express.json());
  app.use('/api', billingRouter);
  return app;
}

let fetchSpy;
beforeEach(() => {
  fetchSpy = jest.spyOn(global, 'fetch');
});
afterEach(() => {
  fetchSpy.mockRestore();
});

// ── /config ────────────────────────────────────────────────────────────────

describe('GET /api/config', () => {
  test('returns the configured org name', async () => {
    process.env.GITHUB_ORG = 'acme-corp';
    const res = await request(makeApp()).get('/api/config');
    expect(res.status).toBe(200);
    expect(res.body.org).toBe('acme-corp');
    process.env.GITHUB_ORG = '';
  });

  test('returns empty string when GITHUB_ORG is unset', async () => {
    process.env.GITHUB_ORG = '';
    const res = await request(makeApp()).get('/api/config');
    expect(res.status).toBe(200);
    expect(res.body.org).toBe('');
  });
});

// ── Missing org ─────────────────────────────────────────────────────────────

describe('Missing org parameter', () => {
  test.each([
    ['/api/billing/summary'],
    ['/api/billing/seats'],
    ['/api/billing/ai-credits'],
    ['/api/billing/sku-rollup'],
    ['/api/billing/historical'],
  ])('GET %s returns 400 when no org is provided', async (path) => {
    const res = await request(makeApp()).get(path);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/org/i);
  });
});

// ── year / month validation ─────────────────────────────────────────────────

describe('year/month validation', () => {
  test('rejects non-numeric year', async () => {
    const res = await request(makeApp()).get('/api/billing/ai-credits?year=abc&org=myorg');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid year');
  });

  test('rejects 2-digit year', async () => {
    const res = await request(makeApp()).get('/api/billing/ai-credits?year=26&org=myorg');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid year');
  });

  test('rejects month=0', async () => {
    const res = await request(makeApp()).get('/api/billing/sku-rollup?month=0&org=myorg');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid month');
  });

  test('rejects month=13', async () => {
    const res = await request(makeApp()).get('/api/billing/historical?month=13&org=myorg');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid month');
  });

  test('accepts valid 4-digit year and 1–12 month', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ usageItems: [] }),
    });
    const res = await request(makeApp()).get('/api/billing/ai-credits?year=2026&month=6&org=myorg');
    expect(res.status).toBe(200);
  });
});

// ── GitHub error body stripping ─────────────────────────────────────────────

describe('GitHub API error handling', () => {
  test('does not forward raw GitHub error body to the client', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: false,
      status: 403,
      text: async () => 'You need scopes: ["read:org"] — token xyz123',
    });
    const res = await request(makeApp()).get('/api/billing/summary?org=myorg');
    expect(res.status).toBe(403);
    expect(res.body.error).not.toContain('read:org');
    expect(res.body.error).not.toContain('xyz123');
    expect(res.body.error).toMatch(/403/);
  });

  test('propagates the GitHub HTTP status to the client', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: false,
      status: 404,
      text: async () => 'Not Found',
    });
    const res = await request(makeApp()).get('/api/billing/summary?org=unknown-org');
    expect(res.status).toBe(404);
  });
});

// ── Seats pagination guard ───────────────────────────────────────────────────

describe('Seats pagination guard', () => {
  test('returns 500 when pagination exceeds 50 pages', async () => {
    // Always return a full page → loop never breaks naturally
    fetchSpy.mockResolvedValue({
      ok: true,
      json: async () => ({ seats: Array(100).fill({ login: 'user' }) }),
    });
    const res = await request(makeApp()).get('/api/billing/seats?org=bigorg');
    expect(res.status).toBe(500);
    expect(res.body.error).toMatch(/pagination exceeded/i);
  }, 10000);
});
