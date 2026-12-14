/**
 * Configured Axios instance for all CRSM API calls.
 *
 * Usage:
 *   import api from '../utils/api.js';
 *   const { data } = await api.get('/admin/cars');
 *   const { data } = await api.post('/api/orders/create', payload);
 *
 * - Base URL reads from VITE_API_URL env variable (set in .env.local)
 * - JWT token is automatically attached from localStorage
 * - 401 responses automatically clear auth and redirect to /login
 */

import axios from 'axios';
import { API_URL } from '../App.jsx';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor — attach token ────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — handle 401 globally ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear auth and send to login
      localStorage.removeItem('token');
      localStorage.removeItem('loggedInUser');
      // Use window.location so the full app re-mounts with fresh auth state
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
