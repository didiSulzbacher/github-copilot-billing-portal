const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

// GitHub billing has a 24-month lookback limit
const MAX_LOOKBACK_MONTHS = 24;

export default function PeriodSelector({ year, month, onChange }) {
  const now = new Date();
  const currentYear  = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Build list of valid (year, month) pairs, newest first
  const options = [];
  for (let i = 0; i < MAX_LOOKBACK_MONTHS; i++) {
    let m = currentMonth - i;
    let y = currentYear;
    while (m <= 0) { m += 12; y--; }
    options.push({ year: y, month: m });
  }

  const value = `${year}-${month}`;

  function handleChange(e) {
    const [y, m] = e.target.value.split('-').map(Number);
    onChange(y, m);
  }

  return (
    <div className="period-selector">
      <span>Period:</span>
      <select value={value} onChange={handleChange}>
        {options.map(({ year: y, month: m }) => (
          <option key={`${y}-${m}`} value={`${y}-${m}`}>
            {MONTH_NAMES[m - 1]} {y}
            {y === currentYear && m === currentMonth ? ' (current)' : ''}
          </option>
        ))}
      </select>
    </div>
  );
}
