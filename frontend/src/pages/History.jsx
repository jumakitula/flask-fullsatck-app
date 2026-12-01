import { useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';

export default function History() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/predictions').then((res) => setItems(res.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <p className="alert error">{error}</p>;
  if (!items) return <p className="muted">Loading…</p>;
  if (items.length === 0) return <p className="alert">Nothing here yet. Your predictions will be listed here.</p>;

  return (
    <>
      <h1>History</h1>
      <div className="card scroll">
        <table>
          <thead>
            <tr><th>Type</th><th>Input</th><th>Result</th><th>Score</th><th>When</th></tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i}>
                <td>{it.type}</td>
                <td>{it.input}</td>
                <td>{it.label}</td>
                <td>{it.score}</td>
                <td>{new Date(it.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
