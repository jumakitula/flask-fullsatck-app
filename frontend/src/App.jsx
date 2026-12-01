import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Sentiment from './pages/Sentiment.jsx';
import ImageClassifier from './pages/ImageClassifier.jsx';
import History from './pages/History.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sentiment" element={<Sentiment />} />
          <Route path="/image" element={<ImageClassifier />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </>
  );
}
