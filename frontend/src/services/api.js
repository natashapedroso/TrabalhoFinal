import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8081/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthenticationRequest = url.includes('/auth/login') || url.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthenticationRequest) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.assign('/login');
      }
    }

    return Promise.reject(error);
  },
);

export function mensagemErro(error, fallback = 'Não foi possível concluir a operação.') {
  const data = error.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.erro) return data.erro;
  if (data && typeof data === 'object') {
    const firstMessage = Object.values(data).find((value) => typeof value === 'string');
    if (firstMessage) return firstMessage;
  }
  if (error.code === 'ECONNABORTED') return 'A API demorou para responder. Tente novamente.';
  if (!error.response) return 'Não foi possível conectar à API. Confira se o backend está rodando.';
  return fallback;
}

export default api;
