import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error('API Error:', error.response.data);
      return Promise.reject(error.response.data);
    } else if (error.request) {
      console.error('Network Error:', error.request);
      return Promise.reject({ message: 'Network error. Please check your connection.' });
    } else {
      console.error('Error:', error.message);
      return Promise.reject({ message: 'An unexpected error occurred.' });
    }
  }
);

export const uploadLogs = async (logs) => {
  const response = await api.post('/logs/bulk-upload', { logs });
  return response.data;
};

export const getLogs = async (params = {}) => {
  const response = await api.get('/logs', { params });
  return response.data;
};

export const getLogStats = async () => {
  const response = await api.get('/logs/stats');
  return response.data;
};

export const getFilterOptions = async () => {
  const response = await api.get('/logs/filter-options');
  return response.data;
};

export default api;