import axios from 'axios';

const LOCAL_API_URL = 'http://localhost:8080';
const PRODUCTION_API_URL = 'https://fintrack-pro-backend-x6u6.onrender.com';
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const isLocalPage = typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);
const isLoopbackApi = configuredApiUrl &&
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredApiUrl);

export const API_BASE_URL = isLocalPage
  ? configuredApiUrl || LOCAL_API_URL
  : configuredApiUrl && !isLoopbackApi
    ? configuredApiUrl
    : PRODUCTION_API_URL;

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

// GLOBAL INTERCEPTOR HANDSHAKE PIPELINE
apiClient.interceptors.request.use(
  (config) => {
    // Try multiple token storage keys
    const token = localStorage.getItem('token') ||
                 localStorage.getItem('fintrack_user_token') ||
                 (() => {
                   try {
                     const user = JSON.parse(localStorage.getItem('fintrack_user'));
                     return user?.token || user?.jwt || user?.accessToken;
                   } catch {
                     return null;
                   }
                 })();

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const expenseService = {
  getExpenses: async (userId, page, size, category) => {
    const params = { page, size };
    if (category && category.trim() !== '') {
      params.category = category;
    }
    const response = await apiClient.get('/expenses', { params });
    return response.data;
  },

  createExpense: async (userId, expenseData) => {
    const response = await apiClient.post('/expenses', expenseData);
    return response.data;
  },

  deleteExpense: async (userId, expenseId) => {
    const response = await apiClient.delete(`/expenses/${expenseId}`);
    return response.data;
  }
};

export const authService = {
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('fintrack_user', JSON.stringify(response.data));
    }
    return response.data;
  },

  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('fintrack_user');
  }
};

export default apiClient;