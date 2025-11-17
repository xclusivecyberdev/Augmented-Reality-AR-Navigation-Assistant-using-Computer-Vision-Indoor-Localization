import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Buildings API
export const buildingsAPI = {
  getAll: () => api.get('/buildings'),
  getById: (id) => api.get(`/buildings/${id}`),
  create: (data) => api.post('/buildings', data),
  update: (id, data) => api.put(`/buildings/${id}`, data),
  delete: (id) => api.delete(`/buildings/${id}`),
  getFloors: (id) => api.get(`/buildings/${id}/floors`),
};

// Floors API
export const floorsAPI = {
  create: (data) => api.post('/maps/floors', data),
  getById: (id) => api.get(`/maps/floors/${id}`),
  update: (id, data) => api.put(`/maps/floors/${id}`, data),
  delete: (id) => api.delete(`/maps/floors/${id}`),
  uploadFloorPlan: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/maps/floors/${id}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// POIs API
export const poisAPI = {
  getAll: (params) => api.get('/pois', { params }),
  getById: (id) => api.get(`/pois/${id}`),
  create: (data) => api.post('/pois', data),
  update: (id, data) => api.put(`/pois/${id}`, data),
  delete: (id) => api.delete(`/pois/${id}`),
  getCategories: () => api.get('/pois/categories'),
  createCategory: (data) => api.post('/pois/categories', data),
};

// Navigation API
export const navigationAPI = {
  getNodes: (params) => api.get('/navigation/nodes', { params }),
  createNode: (data) => api.post('/navigation/nodes', data),
  createEdge: (data) => api.post('/navigation/edges', data),
  calculateRoute: (data) => api.post('/navigation/route', data),
};

// Beacons API
export const beaconsAPI = {
  getAll: (params) => api.get('/beacons', { params }),
  getById: (id) => api.get(`/beacons/${id}`),
  create: (data) => api.post('/beacons', data),
  update: (id, data) => api.put(`/beacons/${id}`, data),
  delete: (id) => api.delete(`/beacons/${id}`),
  generateQR: (id) => api.post('/beacons/generate-qr', { beacon_id: id }),
};
