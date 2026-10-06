import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_URL
  || (import.meta.env.PROD ? 'https://booki-project-oftz.vercel.app/api' : 'http://localhost:5001/api');

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('booki_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('booki_token')) {
      localStorage.removeItem('booki_token');
      window.dispatchEvent(new Event('booki:logout'));
    }
    return Promise.reject(error);
  }
);

export default api;
