import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { Spinner, ErrorBox, Empty } from './LoadingError.jsx';

const usd = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 4 }).format(n);
const num = (n) => new Intl.NumberFormat('en-US').format(Math.round(n));

const COLORS = ['#0969da','#1a7f37','#9a6700','#cf222e','#8250df','#0a3069','#116329','#5c2c2c'];

export default function SpendByModel({ creditsState }) {
  const { data, loading, error } = creditsState;

  if (loading) return <div className="card"><Spinner /></div>;
  if (error)   return <div className="card"><ErrorBox error={error} /></div>;

  // Aggregate by model, parsing defensively by field name (never by array position)
  const byModel = new Map();
  for (const item of data?.usageItems ?? []) {
    const model = item.model || item.sku || 'Unknown';
    const existing = byModel.get(model) ?? { model, credits: 0, spend: 0 };
    existing.credits += item.netQuantity ?? 0;
    existing.spend   += item.netAmount   ?? 0;
    byModel.set(model, existing);
  }

  const rows = [...byModel.values()].sort((a, b) => b.spend - a.spend);
  const totalSpend = rows.reduce((s, r) => s + r.spend, 0);

  if (rows.length === 0) return (
    <div className="card">
      <div className="card-title">Spend by Model</div>
      <Empty />
    </div>
  );

  return (
    <div className="card">
      <div className="card-title">
        Spend by Model
        <span className="card-subtitle">{rows.length} model{rows.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={Math.max(140, rows.length * 36)}>
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 0, right: 12, bottom: 0, left: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={(v) => `$${v.toFixed(2)}`}
              style={{ fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="model"
              width={110}
              style={{ fontSize: 11 }}
              tick={{ fill: '#57606a' }}
            />
            <Tooltip
              formatter={(v) => [usd(v), 'Net spend']}
              contentStyle={{ fontSize: 12 }}
            />
            <Bar dataKey="spend" radius={[0, 4, 4, 0]}>
              {rows.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table>
          <thead>
            <tr>
              <th>Model</th>
              <th className="text-right">Credits</th>
              <th className="text-right">Net Spend</th>
              <th className="text-right">% of Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.model}>
                <td>{r.model}</td>
                <td className="text-right text-mono">{num(r.credits)}</td>
                <td className="text-right text-mono">{usd(r.spend)}</td>
                <td className="text-right">
                  <span className="badge badge-info">
                    {totalSpend > 0 ? ((r.spend / totalSpend) * 100).toFixed(1) : '0.0'}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
