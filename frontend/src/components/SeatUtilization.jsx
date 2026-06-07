import { Spinner, ErrorBox, Empty } from './LoadingError.jsx';

const INACTIVE_DAYS = 30;

function daysSince(dateStr) {
  if (!dateStr) return null;
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr) {
  if (!dateStr) return 'Never';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export default function SeatUtilization({ seatsState }) {
  const { data, loading, error } = seatsState;

  if (loading) return <div className="card"><Spinner /></div>;
  if (error)   return <div className="card"><ErrorBox error={error} /></div>;

  const seats = data?.seats ?? [];
  const total    = seats.length;
  const inactive = seats.filter((s) => {
    const d = daysSince(s.last_activity_at);
    return d === null || d >= INACTIVE_DAYS;
  });

  if (total === 0) return (
    <div className="card">
      <div className="card-title">Seat Utilization</div>
      <Empty message="No seats found for this organization." />
    </div>
  );

  return (
    <div className="card">
      <div className="card-title">
        Seat Utilization
        <span className="card-subtitle">from /copilot/billing/seats</span>
      </div>

      <div className="seats-summary">
        <div className="stat-box">
          <div className="stat-box-value">{total}</div>
          <div className="stat-box-label">Total billed seats</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-value">{total - inactive.length}</div>
          <div className="stat-box-label">Active (last {INACTIVE_DAYS}d)</div>
        </div>
        <div className="stat-box">
          <div className={`stat-box-value${inactive.length > 0 ? ' inactive-flag' : ''}`}>
            {inactive.length}
          </div>
          <div className="stat-box-label">
            Inactive / never used
            {inactive.length > 0 && (
              <span className="badge badge-warn" style={{ marginLeft: 6 }}>
                cost cleanup candidates
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Last Activity</th>
              <th>Editor</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {seats.map((seat, idx) => {
              const days = daysSince(seat.last_activity_at);
              const isInactive = days === null || days >= INACTIVE_DAYS;
              return (
                <tr key={seat.assignee?.login ?? idx}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {seat.assignee?.avatar_url && (
                        <img
                          src={seat.assignee.avatar_url}
                          alt=""
                          width={20}
                          height={20}
                          style={{ borderRadius: '50%' }}
                        />
                      )}
                      {seat.assignee?.login ?? '—'}
                    </div>
                  </td>
                  <td className="text-mono">
                    {formatDate(seat.last_activity_at)}
                    {days !== null && (
                      <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>
                        ({days}d ago)
                      </span>
                    )}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {seat.last_activity_editor ?? '—'}
                  </td>
                  <td>
                    {isInactive
                      ? <span className="badge badge-warn">Inactive</span>
                      : <span className="badge badge-ok">Active</span>}
                    {seat.pending_cancellation_date && (
                      <span className="badge badge-danger" style={{ marginLeft: 6 }}>
                        Cancelling
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
