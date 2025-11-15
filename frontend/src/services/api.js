import axios from "axios";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Create axios instance with a sensible timeout and base URL
const api = axios.create({
  baseURL: API_URL,
  timeout: 15000, // 15s
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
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
    // Network-level errors (no response) often mean backend unreachable or offline
    if (!error.response) {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      const base = API_URL || "backend";
      const networkMsg = offline
        ? "You appear to be offline. Check your internet connection."
        : `Network error: Unable to reach ${base}. Is the backend running?`;
      toast.error(networkMsg);
      return Promise.reject(new Error(networkMsg));
    }

    const message =
      error.response?.data?.error || error.message || "Something went wrong";

    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    } else {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  },

  register: async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    return response.data;
  },
};

// Brand API
export const brandAPI = {
  getAll: async () => {
    const response = await api.get("/brands");
    return response.data.brands;
  },

  getById: async (id) => {
    const response = await api.get(`/brands/${id}`);
    return response.data.brand;
  },

  create: async (data) => {
    const response = await api.post("/brands", data);
    return response.data.brand;
  },

  // Create brand and optionally generate sample mentions to start tracking
  createAndTrack: async (data) => {
    const response = await api.post("/brands/track", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/brands/${id}`, data);
    return response.data.brand;
  },

  delete: async (id) => {
    await api.delete(`/brands/${id}`);
  },
};

// Mention API
export const mentionAPI = {
  getAll: async (params = {}) => {
    const response = await api.get("/mentions", { params });
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/mentions", data);
    return response.data.mention;
  },

  generate: async (brandId, count = 10) => {
    const response = await api.post("/mentions/generate", { brandId, count });
    return response.data;
  },

  getAnalytics: async (brandId, days = 7) => {
    const response = await api.get("/mentions/analytics", {
      params: { brandId, days },
    });
    return response.data.analytics;
  },
};

// Alert API
export const alertAPI = {
  getAll: async (params = {}) => {
    const response = await api.get("/alerts", { params });
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.patch(`/alerts/${id}/read`);
    return response.data.alert;
  },

  resolve: async (id) => {
    const response = await api.patch(`/alerts/${id}/resolve`);
    return response.data.alert;
  },
};

// Demo API
export const demoAPI = {
  generateData: async () => {
    const response = await api.post("/demo/generate-data");
    return response.data;
  },
};

export default api;
