import { axiosAdminOnly } from "./apiClient";

const adminService = {
  /* ===========================
       ADMIN — USER MANAGEMENT (Admin Only)
  =========================== */
  getAllUsers: () => axiosAdminOnly.get("/users/all"),
  getUserById: (id) => axiosAdminOnly.get(`/users/user/${id}`),
  updateUser: (id, data) => axiosAdminOnly.put(`/users/user/${id}`, data),
  deleteUser: (id) => axiosAdminOnly.delete(`/users/user/${id}`),

  /* ===========================
       ADMIN — LOGS (Admin Only)
  =========================== */
  getLogs: () => axiosAdminOnly.get("/logs"),

  /* ===========================
       ADMIN — SYSTEM PERFORMANCE
  =========================== */
  getSystemPerformance: () => axiosAdminOnly.get("/system/metrics"),
};

export default adminService;
