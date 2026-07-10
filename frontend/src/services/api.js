import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add JWT token from localStorage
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

// Interceptor to handle session expiration (optional but useful)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect if unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/' && window.location.pathname !== '/register') {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.post('/users/change-password', data),
  getDashboard: () => api.get('/users/dashboard'),
};

export const medicineAPI = {
  search: (params) => api.get('/medicines', { params }),
  getMyListings: () => api.get('/medicines/my'),
  getById: (id) => api.get(`/medicines/${id}`),
  create: (formData) => api.post('/medicines', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  update: (id, formData) => api.put(`/medicines/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  delete: (id) => api.delete(`/medicines/${id}`),
};

export const requestAPI = {
  getAll: () => api.get('/requests'),
  getMyRequests: () => api.get('/requests/my'),
  getById: (id) => api.get(`/requests/${id}`),
  create: (data) => api.post('/requests', data),
  updateStatus: (id, status) => api.put(`/requests/${id}/status`, null, { params: { status } }),
  delete: (id) => api.delete(`/requests/${id}`),
};

export const transactionAPI = {
  create: (medicineId, quantity) => api.post('/transactions', null, { params: { medicineId, quantity } }),
  getPurchases: () => api.get('/transactions/my-purchases'),
  getSales: () => api.get('/transactions/my-sales'),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  getUnread: () => api.get('/notifications/unread'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getMedicines: () => api.get('/admin/medicines'),
  verifyListing: (id, status) => api.put(`/admin/medicines/${id}/verify`, null, { params: { status } }),
  deleteListing: (id) => api.delete(`/admin/medicines/${id}`),
  getStats: () => api.get('/admin/stats'),
};

export const ocrAPI = {
  uploadAndExtract: (formData) => api.post('/ocr/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

export default api;
