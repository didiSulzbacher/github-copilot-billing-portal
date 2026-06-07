// All requests go to /api/* on the same origin.
// The backend proxy holds the GitHub token — it is never sent to the browser.

async function apiFetch(path) {
  const res = await fetch(`/api${path}`);
  const body = await res.json().catch(() => ({ error: res.statusText }));
  if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
  return body;
}

export const fetchConfig = () =>
  apiFetch('/config');

export const fetchBillingSummary = (org) =>
  apiFetch(`/billing/summary?org=${encodeURIComponent(org)}`);

export const fetchSeats = (org) =>
  apiFetch(`/billing/seats?org=${encodeURIComponent(org)}`);

export const fetchAiCredits = (org, year, month) =>
  apiFetch(`/billing/ai-credits?org=${encodeURIComponent(org)}&year=${year}&month=${month}`);

export const fetchSkuRollup = (org, year, month) =>
  apiFetch(`/billing/sku-rollup?org=${encodeURIComponent(org)}&year=${year}&month=${month}`);

export const fetchHistorical = (org, year, month) =>
  apiFetch(`/billing/historical?org=${encodeURIComponent(org)}&year=${year}&month=${month}`);
