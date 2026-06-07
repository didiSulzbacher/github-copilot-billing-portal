import { useState, useEffect, useCallback } from 'react';
import HeaderSummary from './components/HeaderSummary.jsx';
import SpendByModel from './components/SpendByModel.jsx';
import AllSkuRollup from './components/AllSkuRollup.jsx';
import SeatUtilization from './components/SeatUtilization.jsx';
import PeriodSelector from './components/PeriodSelector.jsx';
import { Spinner, ErrorBox } from './components/LoadingError.jsx';
import {
  fetchConfig,
  fetchBillingSummary,
  fetchSeats,
  fetchAiCredits,
  fetchSkuRollup,
  fetchHistorical,
} from './api.js';

function useApiState() {
  return useState({ data: null, loading: true, error: null });
}

function idle() { return { data: null, loading: false, error: null }; }

export default function App() {
  const now = new Date();
  const [org, setOrg]         = useState('');
  const [orgError, setOrgError] = useState(null);
  const [year, setYear]       = useState(now.getFullYear());
  const [month, setMonth]     = useState(now.getMonth() + 1);
  const [lastFetch, setLastFetch] = useState(null);
  const [showHistorical, setShowHistorical] = useState(false);

  const [summaryState, setSummaryState]   = useApiState();
  const [seatsState, setSeatsState]       = useApiState();
  const [creditsState, setCreditsState]   = useApiState();
  const [skuState, setSkuState]           = useApiState();
  const [histState, setHistState]         = useState(idle());

  // Load org name from server config on mount
  useEffect(() => {
    fetchConfig()
      .then((cfg) => { if (cfg.org) setOrg(cfg.org); })
      .catch((err) => setOrgError(err.message));
  }, []);

  // Reload all period-dependent data when org or period changes
  useEffect(() => {
    if (!org) return;
    setLastFetch(new Date());

    setSummaryState({ data: null, loading: true, error: null });
    fetchBillingSummary(org)
      .then((d) => setSummaryState({ data: d, loading: false, error: null }))
      .catch((e) => setSummaryState({ data: null, loading: false, error: e.message }));

    // Seats don't vary by period — reload only on org change
    setSeatsState({ data: null, loading: true, error: null });
    fetchSeats(org)
      .then((d) => setSeatsState({ data: d, loading: false, error: null }))
      .catch((e) => setSeatsState({ data: null, loading: false, error: e.message }));

    setCreditsState({ data: null, loading: true, error: null });
    fetchAiCredits(org, year, month)
      .then((d) => setCreditsState({ data: d, loading: false, error: null }))
      .catch((e) => setCreditsState({ data: null, loading: false, error: e.message }));

    setSkuState({ data: null, loading: true, error: null });
    fetchSkuRollup(org, year, month)
      .then((d) => setSkuState({ data: d, loading: false, error: null }))
      .catch((e) => setSkuState({ data: null, loading: false, error: e.message }));

    // Reset historical when period changes
    setHistState(idle());
    setShowHistorical(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [org, year, month]);

  const handlePeriodChange = useCallback((y, m) => {
    setYear(y);
    setMonth(m);
  }, []);

  function loadHistorical() {
    if (histState.data || histState.loading) return;
    setHistState({ data: null, loading: true, error: null });
    fetchHistorical(org, year, month)
      .then((d) => setHistState({ data: d, loading: false, error: null }))
      .catch((e) => setHistState({ data: null, loading: false, error: e.message }));
  }

  const isCurrentMonth =
    year === now.getFullYear() && month === now.getMonth() + 1;

  return (
    <div>
      <header className="app-header">
        <div className="app-header-inner">
          <div>
            <h1>GitHub Copilot Billing Portal</h1>
            {org && (
              <div className="org-chip">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M1.5 14.25c0 .138.112.25.25.25H4v-1.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75v1.25h2.25a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25h-8.5a.25.25 0 0 0-.25.25ZM3.75 6a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 3.75 6Zm.75 2.25h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5ZM7.25 6a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 7.25 6Zm.75 2.25h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5Z"/>
                </svg>
                {org}
              </div>
            )}
          </div>
          <div className="header-right">
            <PeriodSelector year={year} month={month} onChange={handlePeriodChange} />
            {lastFetch && (
              <span className="data-timestamp">
                Data as of {lastFetch.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        {!org && !orgError && (
          <div className="setup-notice">
            No organization configured. Set <code>GITHUB_ORG</code> in the
            backend <code>.env</code> file and restart the server.
          </div>
        )}
        {orgError && <ErrorBox error={`Could not load server config: ${orgError}`} />}

        <HeaderSummary
          summaryState={summaryState}
          creditsState={creditsState}
          seatsState={seatsState}
          year={year}
          month={month}
          isCurrentMonth={isCurrentMonth}
        />

        <div className="grid-2">
          <SpendByModel creditsState={creditsState} />
          <AllSkuRollup skuState={skuState} />
        </div>

        <SeatUtilization seatsState={seatsState} />

        {/* Historical (pre-June 2026) — legacy premium-request data only */}
        <div className="card historical-section">
          <button
            className="historical-toggle"
            onClick={() => {
              setShowHistorical((v) => !v);
              if (!showHistorical) loadHistorical();
            }}
          >
            {showHistorical ? '▾' : '▸'} Historical data
            <span className="legacy-label">Pre-June 2026 · Legacy</span>
          </button>

          {showHistorical && (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                This view uses the <code>premium_request/usage</code> endpoint.
                It serves data from the legacy &quot;premium requests&quot; billing model
                that was replaced by AI Credits on June 1, 2026.
                Use only to audit historical spend before that date.
              </p>
              {histState.loading && <Spinner />}
              {histState.error   && <ErrorBox error={histState.error} />}
              {histState.data && (
                <pre style={{
                  background: '#f6f8fa',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  padding: 12,
                  fontSize: 12,
                  overflowX: 'auto',
                }}>
                  {JSON.stringify(histState.data, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
