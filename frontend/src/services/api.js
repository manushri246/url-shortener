import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const urlService = {
  // Create a short URL
  create: async (originalUrl, customAlias = null, expiresAt = null) => {
    const payload = { originalUrl };
    if (customAlias) payload.customAlias = customAlias;
    if (expiresAt) payload.expiresAt = expiresAt;

    const response = await api.post('/api/urls', payload);
    return response.data;
  },

  // List all short URLs with pagination and sorting
  list: async (page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC') => {
    const response = await api.get('/api/urls', {
      params: { page, limit, sortBy, sortOrder },
    });
    return response.data;
  },

  // Get metadata for a single short code
  getMetadata: async (shortCode) => {
    const response = await api.get(`/api/urls/${shortCode}`);
    return response.data;
  },

  // Update URL details
  update: async (shortCode, { originalUrl, customAlias, expiresAt, isActive }) => {
    const payload = {};
    if (originalUrl !== undefined) payload.originalUrl = originalUrl;
    if (customAlias !== undefined) payload.customAlias = customAlias;
    if (expiresAt !== undefined) payload.expiresAt = expiresAt;
    if (isActive !== undefined) payload.isActive = isActive;

    const response = await api.put(`/api/urls/${shortCode}`, payload);
    return response.data;
  },

  // Delete a short URL (soft or hard)
  delete: async (shortCode, hard = false) => {
    const response = await api.delete(`/api/urls/${shortCode}`, {
      params: { hard },
    });
    return response.data;
  },

  // Get statistics for a short URL
  getStats: async (shortCode) => {
    const response = await api.get(`/api/urls/${shortCode}/stats`);
    return response.data;
  },
};

export default api;
