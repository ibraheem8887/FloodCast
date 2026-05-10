/* Circle Color Helper */
export function getCircleColor(prob) {
  if (prob >= 80) return "red";
  if (prob >= 50) return "orange";
  if (prob >= 20) return "#eab308"; // yellow
  return "green";
}

/* Map engine risk_level string → SEV key */
export function mapRiskLevel(riskLevel) {
  const map = { "Extreme": "Extreme", "High": "High", "Medium": "Moderate", "Low": "Low" };
  return map[riskLevel] || "Low";
}

/* Default Prediction Placeholder (shown before API call completes) */
export function defaultPrediction() {
  return {
    probability: 0,
    severity: "Low",
    riskType: "Loading...",
    district: "—",
    rainToday: 0,
    tempToday: 0,
    elevation: 0,
    drainageScore: 0,
    soilType: "—",
    lat: null,
    lon: null,
    matchDistance: 0,
    sevenDayForecast: [],
  };
}

/* Fallback coordinates for Pakistan */
export function normalizeCoords(location) {
  return {
    lat: location?.lat ?? 30.3753,
    lng: location?.lng ?? 69.3451,
  };
}
