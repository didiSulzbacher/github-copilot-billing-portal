// All requests go to /api/* on the same origin.
// The backend proxy holds the GitHub token — it is never sent to the browser.
//
// Set VITE_DEMO=true in frontend/.env.local to use mock data without a real token.

import * as mock from './mockData.js';

const DEMO = import.meta.env.VITE_DEMO === 'true';

function pause(ms = 500) {
  return new Promise((r) => setTimeout(r, ms));
}

async function apiFetch(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(`/api${path}`, { signal: controller.signal });
    const body = await res.json().catch(() => ({ error: res.statusText }));
    if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
    return body;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Request timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const fetchConfig = async () => {
  if (DEMO) { await pause(200); return mock.mockConfig; }
  return apiFetch('/config');
};

export const fetchBillingSummary = async (org) => {
  if (DEMO) { await pause(); return mock.mockBillingSummary; }
  return apiFetch(`/billing/summary?org=${encodeURIComponent(org)}`);
};

export const fetchSeats = async (org) => {
  if (DEMO) { await pause(700); return mock.mockSeats; }
  return apiFetch(`/billing/seats?org=${encodeURIComponent(org)}`);
};

export const fetchAiCredits = async (org, year, month) => {
  if (DEMO) { await pause(400); return mock.mockAiCredits; }
  return apiFetch(`/billing/ai-credits?org=${encodeURIComponent(org)}&year=${year}&month=${month}`);
};

export const fetchSkuRollup = async (org, year, month) => {
  if (DEMO) { await pause(600); return mock.mockSkuRollup; }
  return apiFetch(`/billing/sku-rollup?org=${encodeURIComponent(org)}&year=${year}&month=${month}`);
};

export const fetchHistorical = async (org, year, month) => {
  if (DEMO) { await pause(500); return mock.mockHistorical; }
  return apiFetch(`/billing/historical?org=${encodeURIComponent(org)}&year=${year}&month=${month}`);
};
