import axios from 'axios';

const apiBaseUrl =
  process.env.REACT_APP_API_URL ||
  'https://skillmandi-backend-y9r3.onrender.com/api';

const api = axios.create({
  baseURL: apiBaseUrl,
});

// Automatically attach the login token to every request, if we have one saved
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
