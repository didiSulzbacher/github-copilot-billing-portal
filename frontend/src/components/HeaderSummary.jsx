import { getCreditsPerUser, CREDIT_USD, PROMO_START, PROMO_END, CREDITS_PROMO } from '../credits.js';
import { Spinner, ErrorBox, Empty } from './LoadingError.jsx';

const usd = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n);
const num = (n) =>
  new Intl.NumberFormat('en-US').format(Math.round(n));

function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

export default function HeaderSummary({ summaryState, creditsState, seatsState, year, month, isCurrentMonth }) {
  const loading = summaryState.loading || creditsState.loading;
  const error   = summaryState.error || creditsState.error;

  if (loading) return <div className="card"><Spinner /></div>;
  if (error)   return <div className="card"><ErrorBox error={error} /></div>;

  const seats =
    summaryState.data?.seat_breakdown?.total ??
    summaryState.data?.total_seats_in_use ??
    seatsState.data?.total_seats ??
    0;

  const usageItems = creditsState.data?.usageItems ?? [];
  const totalCredits = usageItems.reduce((s, i) => s + (i.netQuantity ?? 0), 0);
  const totalSpend   = usageItems.reduce((s, i) => s + (i.netAmount   ?? 0), 0);

  const creditsPerUser = getCreditsPerUser(year, month);
  const allowanceCredits = seats * creditsPerUser;
  const allowanceUSD     = allowanceCredits * CREDIT_USD;

  const pct = allowanceCredits > 0 ? (totalCredits / allowanceCredits) * 100 : 0;
  const fillClass = pct >= 100 ? 'danger' : pct >= 80 ? 'warn' : 'ok';

  // Linear projection for current month
  let projected = null;
  let willExceed = false;
  if (isCurrentMonth) {
    const today = new Date();
    const elapsed = today.getDate();
    const total   = daysInMonth(year, month);
    if (elapsed > 0) {
      projected = (totalSpend / elapsed) * total;
      willExceed = projected > allowanceUSD;
    }
  }

  const isPromo =
    new Date(Date.UTC(year, month - 1, 1)) >= PROMO_START &&
    new Date(Date.UTC(year, month - 1, 1)) < PROMO_END;

  return (
    <div className="card">
      <div className="card-title">
        Billing Summary
        <span className="card-subtitle">
          {new Date(year, month - 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })}
        </span>
      </div>

      <div className="metrics-grid">
        <div className="metric">
          <span className="metric-label">Billed Seats</span>
          <span className="metric-value">{seats.toLocaleString()}</span>
          <span className="metric-sub">
            {summaryState.data?.seat_breakdown?.active_this_cycle != null
              ? `${summaryState.data.seat_breakdown.active_this_cycle} active this cycle`
              : 'from billing API'}
          </span>
        </div>

        <div className="metric">
          <span className="metric-label">Total Net Spend</span>
          <span className="metric-value">{usd(totalSpend)}</span>
          <span className="metric-sub">{num(totalCredits)} AI Credits consumed</span>
        </div>

        <div className="metric">
          <span className="metric-label">Monthly Allowance</span>
          <span className="metric-value">{usd(allowanceUSD)}</span>
          <span className="metric-sub">{num(allowanceCredits)} credits ({creditsPerUser.toLocaleString()}/seat)</span>
        </div>

        {projected !== null && (
          <div className="metric">
            <span className="metric-label">Projected Month-End</span>
            <span className="metric-value" style={{ color: willExceed ? 'var(--red)' : 'inherit' }}>
              {usd(projected)}
            </span>
            <span className="metric-sub">
              {willExceed
                ? <span className="badge badge-danger">⚠ Exceeds allowance</span>
                : <span className="badge badge-ok">On track</span>}
            </span>
          </div>
        )}
      </div>

      {allowanceCredits > 0 && (
        <div className="allowance-section">
          <div className="allowance-header">
            <span>Credits used: {num(totalCredits)} / {num(allowanceCredits)}</span>
            <span className={`badge badge-${fillClass}`}>{Math.min(pct, 100).toFixed(1)}%</span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${fillClass}`}
              style={{ width: `${Math.min(pct, 100)}%` }}
            />
          </div>
          <div className="allowance-footer">
            <span>{usd(totalSpend)} of {usd(allowanceUSD)} allowance used</span>
            {pct > 100 && (
              <span style={{ color: 'var(--red)' }}>
                {num(totalCredits - allowanceCredits)} credits over allowance
              </span>
            )}
          </div>
        </div>
      )}

      {isPromo && (
        <p className="promo-note">
          ✨ Promotional rate active: {CREDITS_PROMO.toLocaleString()} credits/seat/month
          (June 1 – September 1, 2026). Standard rate of 1,900 credits/seat resumes after.
        </p>
      )}

      {usageItems.length === 0 && !loading && (
        <Empty message="No AI Credit usage recorded for this period." />
      )}
    </div>
  );
}
