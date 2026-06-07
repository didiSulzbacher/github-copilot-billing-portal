export function Spinner() {
  return (
    <div className="state-box">
      <div className="spinner" />
      Loading…
    </div>
  );
}

export function ErrorBox({ error }) {
  return (
    <div className="error-box">
      <strong>Failed to load data</strong>
      {error}
    </div>
  );
}

export function Empty({ message = 'No data available for this period.' }) {
  return <div className="state-box">{message}</div>;
}
