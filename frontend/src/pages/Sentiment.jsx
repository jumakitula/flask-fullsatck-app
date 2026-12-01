import { useState } from 'react';
import api, { errorMessage } from '../services/api';

export default function Sentiment() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  function startListening() {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.onresult = (event) =>
      setText(Array.from(event.results).map((r) => r[0].transcript).join(''));
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.post('/sentiment', { text });
      setResult(res.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Sentiment analysis</h1>
      <form className="card" onSubmit={handleSubmit}>
        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or speak a sentence to analyze"
        />
        <div className="row">
          <button type="submit" disabled={loading || !text.trim()}>
            {loading ? 'Analyzing…' : 'Analyze text'}
          </button>
          {SpeechRecognition ? (
            <button type="button" className="secondary" onClick={startListening} disabled={listening}>
              {listening ? 'Listening…' : 'Speak instead'}
            </button>
          ) : (
            <span className="muted">Voice input isn’t supported in this browser. Type instead.</span>
          )}
        </div>
      </form>
      {error && <p className="alert error">{error}</p>}
      {result && (
        <div className={`card result ${result.label}`}>
          <strong>{result.label}</strong>
          <span className="muted">Confidence {result.score}</span>
        </div>
      )}
    </>
  );
}
