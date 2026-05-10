import { axiosPublic } from "./apiClient";

const authService = {
  /* ===========================
       USER AUTH (Public)
  =========================== */
  registerUser: (data) => axiosPublic.post("/users/register", data),
  loginUser: (data) => axiosPublic.post("/users/login", data),

  /* ===========================
       ADMIN AUTH (Public)
  =========================== */
  loginAdmin: (data) => axiosPublic.post("/admin/login", data),

  /* ===========================
       HELPER FUNCTIONS
  =========================== */
  isAdminLoggedIn: () => {
    return !!localStorage.getItem("adminToken");
  },
  
  isUserLoggedIn: () => {
    return !!localStorage.getItem("userToken");
  },
  
  logoutAdmin: () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
  },
  
  logoutUser: () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("user");
  },
  
  logoutAll: () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    localStorage.removeItem("userToken");
    localStorage.removeItem("user");
  }
};

export default authService;
