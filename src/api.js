import axios from 'axios';
import { API_URL } from './config';

let token = null;
export const setToken = (t) => { token = t; };

const api = axios.create({ baseURL: API_URL, timeout: 15000 });
api.interceptors.request.use((cfg) => {
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };
api.interceptors.response.use((r) => r, (e) => {
  if (e?.response?.status === 401 && token && onUnauthorized) onUnauthorized();
  return Promise.reject(e);
});

export const errMsg = (e) => e?.response?.data?.message || (e?.message === 'Network Error' ? `Cannot reach server (${API_URL})` : e?.message) || 'Something went wrong';
export default api;
