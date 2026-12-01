import { useEffect, useState } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Tooltip, Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api, { errorMessage } from '../services/api';
import StatCard from '../components/StatCard.jsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/stats').then((res) => setStats(res.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <p className="alert error">{error}</p>;
  if (!stats) return <p className="muted">Loading…</p>;
  if (stats.total === 0)
    return <p className="alert">No predictions yet. Run one on the Sentiment or Image page and it will appear here.</p>;

  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid">
        <StatCard label="Total predictions" value={stats.total} />
        <StatCard label="Average confidence" value={stats.average_confidence} />
        <StatCard label="Classes seen" value={stats.labels.length} />
      </div>
      <div className="grid two">
        <div className="card">
          <h2>Recent confidence</h2>
          <Line data={{
            labels: stats.runs.map((_, i) => `#${i + 1}`),
            datasets: [{ label: 'Confidence', data: stats.runs, borderColor: '#0f766e', backgroundColor: '#0f766e' }],
          }} />
        </div>
        <div className="card">
          <h2>Predictions by class</h2>
          <Bar data={{
            labels: stats.labels,
            datasets: [{ label: 'Predictions', data: stats.counts, backgroundColor: '#b45309' }],
          }} />
        </div>
      </div>
    </>
  );
}
