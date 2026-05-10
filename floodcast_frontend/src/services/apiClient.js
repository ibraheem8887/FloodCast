import axios from "axios";

// Create axios instances
export const axiosPublic = axios.create({
  baseURL: "/api",
});

export const axiosWithAuth = axios.create({
  baseURL: "/api",
});

export const axiosAdminOnly = axios.create({
  baseURL: "/api",
});

// Interceptor for axiosWithAuth (for user & admin shared access)
axiosWithAuth.interceptors.request.use((config) => {
  const userToken = localStorage.getItem("userToken");
  const adminToken = localStorage.getItem("adminToken");
  const token = adminToken || userToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Interceptor for axiosAdminOnly (strict admin routes)
axiosAdminOnly.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem("adminToken");
  
  if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else {
    console.warn("⚠️ No adminToken found for admin route:", config.url);
  }

  return config;
});

// Shared helper functions
export const getAdminFromStorage = () => {
  const admin = localStorage.getItem("admin");
  return admin ? JSON.parse(admin) : null;
};

export const getUserFromStorage = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};