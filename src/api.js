import axios from 'axios';
import { API_URL } from './config';

let token = null;
export const setToken = (t) => { token = t; };

// Render's free tier sleeps when idle; a cold start can take up to ~60s, so allow for it.
const api = axios.create({ baseURL: API_URL, timeout: 75000 });

/** Fire-and-forget request that wakes a sleeping server as soon as the app opens. */
export const wakeServer = () => { try { fetch(API_URL.replace(/\/api\/?$/, '') + '/health').catch(() => {}); } catch (e) { /* ignore */ } };
api.interceptors.request.use((cfg) => {
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
api.interceptors.response.use((r) => r, async (e) => {
  if (e?.response?.status === 401 && token && onUnauthorized) onUnauthorized();
  // Retry safe (GET) requests while the server is waking up: no response, or 502/503/504.
  const cfg = e?.config;
  const waking = !e?.response || [502, 503, 504].includes(e.response.status);
  if (cfg && waking && String(cfg.method || 'get').toLowerCase() === 'get' && (cfg.__retries || 0) < 3) {
    cfg.__retries = (cfg.__retries || 0) + 1;
    await sleep(2500 * cfg.__retries);
    return api(cfg);
  }
  return Promise.reject(e);
});

export const errMsg = (e) => e?.response?.data?.message || (e?.message === 'Network Error' || /timeout/i.test(e?.message || '') ? 'The server is waking up or unreachable. Please wait a few seconds and try again.' : e?.message) || 'Something went wrong';
export default api;
