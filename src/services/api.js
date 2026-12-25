import axios from 'axios';

/**
 * Single Axios instance for every backend call.
 * The JWT is attached here (never inside components) and backend error envelopes
 * are normalised into a predictable `message` used by all Redux slices.
 */
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, ''),
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

let tokenProvider = () => null;
export function setTokenProvider(fn) {
  tokenProvider = fn;
}

api.interceptors.request.use((config) => {
  const token = tokenProvider();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const normalized = new Error(data?.error?.message || data?.message || 'Network error. Please try again.');
    normalized.status = error.response?.status || 0;
    normalized.code = data?.error?.code || 'NETWORK_ERROR';
    normalized.details = data?.error?.details;
    return Promise.reject(normalized);
  },
);

export default api;
