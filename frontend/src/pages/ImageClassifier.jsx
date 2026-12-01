import { useState } from 'react';
import api, { errorMessage } from '../services/api';

export default function ImageClassifier() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function onSelect(e) {
    const f = e.target.files[0];
    setFile(f || null);
    setPreview(f ? URL.createObjectURL(f) : '');
    setResult(null);
    setError('');
  }

  async function handleUpload() {
    const formData = new FormData();
    formData.append('image', file);
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/classify', formData);
      setResult(res.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Image classifier</h1>
      <div className="card">
        <input type="file" accept="image/jpeg,image/png" onChange={onSelect} />
        {preview && <img className="preview" src={preview} alt="Selected upload preview" />}
        <button onClick={handleUpload} disabled={!file || loading}>
          {loading ? 'Classifying…' : 'Classify image'}
        </button>
      </div>
      {error && <p className="alert error">{error}</p>}
      {result && (
        <div className="card result">
          <strong>{result.label}</strong>
          <span className="muted">Confidence {result.confidence}</span>
        </div>
      )}
    </>
  );
}
