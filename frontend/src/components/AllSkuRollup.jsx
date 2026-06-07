import { Spinner, ErrorBox, Empty } from './LoadingError.jsx';

const usd = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 4 }).format(n ?? 0);
const num = (n) => new Intl.NumberFormat('en-US').format(Math.round(n ?? 0));

// Actions spend appears here when Copilot Code Review runs — surface it explicitly
const ACTIONS_NOTE = 'Includes Actions minutes consumed by Copilot Code Review. ' +
  'This spend is reported under Actions, not Copilot, in GitHub\'s billing breakdown.';

export default function AllSkuRollup({ skuState }) {
  const { data, loading, error } = skuState;

  if (loading) return <div className="card"><Spinner /></div>;
  if (error)   return <div className="card"><ErrorBox error={error} /></div>;

  // Parse defensively — the summary shape may vary; look for usageItems or similar arrays
  const items = data?.usageItems ?? data?.items ?? data?.usage ?? [];
  const hasActions = items.some((i) => (i.product ?? '').toLowerCase() === 'actions');

  if (items.length === 0) return (
    <div className="card">
      <div className="card-title">All-Product Spend Rollup</div>
      <Empty />
    </div>
  );

  return (
    <div className="card">
      <div className="card-title">
        All-Product Spend Rollup
        <span className="card-subtitle">{items.length} line item{items.length !== 1 ? 's' : ''}</span>
      </div>

      {hasActions && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.4 }}>
          ℹ️ {ACTIONS_NOTE}
        </p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th className="text-right">Gross Qty</th>
              <th className="text-right">Net Spend</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx}>
                <td>
                  {item.product ?? '—'}
                  {(item.product ?? '').toLowerCase() === 'actions' && (
                    <span className="badge badge-warn" style={{ marginLeft: 6 }}>Actions</span>
                  )}
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{item.sku ?? item.unitType ?? '—'}</td>
                <td className="text-right text-mono">{num(item.grossQuantity)}</td>
                <td className="text-right text-mono">{usd(item.netAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
