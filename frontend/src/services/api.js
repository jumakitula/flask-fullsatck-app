import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
  timeout: 15000,
});

export function errorMessage(err) {
  return err.response?.data?.error || 'Could not reach the server. Check that the backend is running.';
}

export default api;
