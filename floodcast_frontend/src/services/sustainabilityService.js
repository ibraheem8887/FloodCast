import axios from "axios";

const sustainabilityService = {
  getSuitabilityAnalysis: (location) => axios.post("http://localhost:5002/api/suitability", { location }),
};

export default sustainabilityService;
