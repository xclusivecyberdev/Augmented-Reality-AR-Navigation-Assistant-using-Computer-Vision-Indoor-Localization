import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = __DEV__
  ? 'http://localhost:5000/api'
  : 'https://your-production-api.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      AsyncStorage.removeItem('authToken');
    }
    return Promise.reject(error);
  }
);

export default api;

// API endpoints
export const buildingsAPI = {
  getAll: () => api.get('/buildings'),
  getById: (id) => api.get(`/buildings/${id}`),
  getFloors: (id) => api.get(`/buildings/${id}/floors`),
};

export const mapsAPI = {
  getFloor: (id) => api.get(`/maps/floors/${id}`),
  uploadFloorPlan: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/maps/floors/${id}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const poisAPI = {
  search: (buildingId, query) => api.get('/pois/search', {
    params: { building_id: buildingId, q: query }
  }),
  getByFloor: (floorId) => api.get('/pois', { params: { floor_id: floorId } }),
  getById: (id) => api.get(`/pois/${id}`),
};

export const navigationAPI = {
  calculateRoute: (data) => api.post('/navigation/route', data),
  getRoute: (id) => api.get(`/navigation/routes/${id}`),
  findNearestNode: (data) => api.post('/navigation/nearest-node', data),
};

export const beaconsAPI = {
  getByFloor: (floorId) => api.get('/beacons', { params: { floor_id: floorId } }),
  localize: (signals) => api.post('/beacons/localize', { signals }),
};

export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (data) => api.post('/auth/register', data),
  getCurrentUser: () => api.get('/auth/me'),
};
