// client/src/services/api.js
import axios from 'axios';

// Use full backend URL in development, relative in production
const API_URL = import.meta.env.DEV 
  ? 'http://localhost:5000/api'     // ← This line fixes the 404 immediately
  : '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ... rest of the file remains exactly the same
// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  resendOTP: (data) => api.post('/auth/resend-otp', data),

  // Authenticator-app (TOTP) MFA
  mfaSetup: () => api.post('/auth/mfa/setup'),
  mfaEnable: (token) => api.post('/auth/mfa/enable', { token }),
  mfaDisable: (password) => api.post('/auth/mfa/disable', { password }),

  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout')
};
// Contact APIs
export const contactAPI = {
  send: (data) => api.post('/contacts/send', data),
  getReceived: (params) => api.get('/contacts/received', { params }),
  getSent: (params) => api.get('/contacts/sent', { params }),
  getById: (id) => api.get(`/contacts/${id}`),
  delete: (id) => api.delete(`/contacts/${id}`),
  getStats: () => api.get('/contacts/stats/summary')
};
// Admin APIs
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  updateUserStatus: (id, isActive) => api.put(`/admin/users/${id}/status`, { isActive }),
  getAllContacts: () => api.get('/admin/contacts'),
  getStats: () => api.get('/admin/stats'),
  getAccessControl: () => api.get('/admin/access-control')
};
export default api;