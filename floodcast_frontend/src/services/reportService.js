import { axiosPublic, axiosAdminOnly } from "./apiClient";

const reportService = {
  /* ===========================
       USER REPORTS (Public)
  =========================== */
  createReport: (data) => axiosPublic.post("/reports", data),

  /* ===========================
       ADMIN — REPORT MANAGEMENT (Admin Only)
  =========================== */
  getAllReports: () => axiosAdminOnly.get("/reports/all"),
  getSingleReport: (id) => axiosAdminOnly.get(`/reports/view/${id}`),
  deleteReport: (id) => axiosAdminOnly.delete(`/reports/${id}`),
};

export default reportService;
