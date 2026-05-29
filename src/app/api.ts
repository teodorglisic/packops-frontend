/**
 * Erstellt von: Teodor Glisic
 */

import axios from 'axios';

// Create a custom Axios instance
const api = axios.create({
  // If you are using Vite proxy or package.json proxy, you can leave this blank.
  // Otherwise, add your backend URL: baseURL: 'http://localhost:8080'
  // baseURL: "http://localhost:8080", // Auskommentiert, damit der Nginx/Vite Proxy übernimmt
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    // Look for the token in sessionStorage
    const token = sessionStorage.getItem('usertoken');
    
    // If the token exists, attach it to the Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;