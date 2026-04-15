import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // Point to Django backend
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 0, // 0 specifies no timeout for infinitely long model processing
  withCredentials: true, // Crucial for sending/receiving HttpOnly cookies
});

// Response interceptor — handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // If unauthorized, redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
