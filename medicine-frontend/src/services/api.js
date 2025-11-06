import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 minutes for AI requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for loading states
api.interceptors.request.use(
  (config) => {
    // You can add loading logic here
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// API Service Functions
export const apiService = {
  // Health and Stats
  getHealth: () => api.get('/health'),
  getStats: () => api.get('/stats'),

  // AI Analysis
  analyzeSymptoms: (data) => api.post('/ai/analyze-symptoms', data),
  getRemedyDetails: (remedyName) => api.post('/ai/remedy-details', { remedy_name: remedyName }),
  quickSymptomSearch: (symptom) => api.get(`/ai/quick-search/${symptom}`),

  // Medicines
  getMedicines: (params = {}) => api.get('/medicines/', { params }),
  getMedicine: (id) => api.get(`/medicines/${id}`),
  getRelatedMedicines: (id) => api.get(`/medicines/${id}/related`),
  getMedicinesBySystem: (system) => api.get(`/medicines/systems/${system}`),
  searchMedicinesBySymptoms: (symptoms, culturalSystem = null) => {
    const params = new URLSearchParams();
    params.append('symptoms', symptoms.join(','));
    if (culturalSystem) params.append('cultural_system', culturalSystem);
    return api.get(`/medicines/symptoms/search?${params}`);
  },

  // Plants
  getPlants: (params = {}) => api.get('/plants/', { params }),
  getPlant: (id) => api.get(`/plants/${id}`),
  getPlantFamilies: () => api.get('/plants/families/list'),
  searchPlantsByUse: (use) => api.get(`/plants/search/by-use/${use}`),

  // Symptoms
  getSymptoms: (params = {}) => api.get('/symptoms/', { params }),
  getSymptom: (id) => api.get(`/symptoms/${id}`),
  getSymptomCategories: () => api.get('/symptoms/categories/list'),
  getMedicinesForSymptom: (id) => api.get(`/symptoms/${id}/medicines`),

  // Cultural Systems
  getCulturalSystems: (params = {}) => api.get('/systems/', { params }),
  getCulturalSystem: (id) => api.get(`/systems/${id}`),
  getSystemsByRegion: (region) => api.get(`/systems/region/${region}`),
  compareSystems: (systemIds) => api.get(`/systems/search/compare?system_ids=${systemIds.join(',')}`),

  // Search
  globalSearch: (query, types = null) => {
    const params = new URLSearchParams();
    params.append('q', query);
    if (types) params.append('types', types.join(','));
    return api.get(`/search/?${params}`);
  },
  advancedSearch: (data) => api.post('/search/advanced', data),
  getSearchSuggestions: (partial) => api.get(`/search/suggestions/${partial}`),
  getAutocomplete: (field, partial = '') => {
    const params = new URLSearchParams();
    if (partial) params.append('partial', partial);
    return api.get(`/search/autocomplete/${field}?${params}`);
  },
  getTrendingSearches: () => api.get('/search/trending'),
};

export default api;
