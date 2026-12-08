import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mm_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize error message extraction
    const customError = {
      status: error.response?.status,
      code: error.response?.data?.error || 'UNKNOWN_ERROR',
      detail: error.response?.data?.detail || error.message || 'An unexpected error occurred.',
      fieldErrors: error.response?.data?.field_errors || {},
    };
    return Promise.reject(customError);
  }
);

export default apiClient;

