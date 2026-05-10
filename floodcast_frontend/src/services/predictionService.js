import { axiosPublic } from "./apiClient";

const predictionService = {
  /* ===========================
       PREDICTIONS & ANALYSIS
  =========================== */
  getPrediction: (location) => axiosPublic.post("/prediction", { location }),
  getFloodHistory: (lat, lon) => axiosPublic.get("/flood/lookup", { params: { lat, lon } }),
};

export default predictionService;
