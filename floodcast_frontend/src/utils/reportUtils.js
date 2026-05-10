/**
 * Maps probability percentage to a risk category string.
 */
export const getRiskCategory = (probability) => {
  if (probability >= 80) return "CRITICAL";
  if (probability >= 60) return "HIGH";
  if (probability >= 40) return "MEDIUM";
  if (probability >= 20) return "LOW";
  return "MINIMAL";
};

/**
 * Returns a list of recommendations based on flood probability.
 */
export const getRecommendations = (probability) => {
  if (probability >= 70) {
    return [
      "Immediate evacuation recommended",
      "Contact local disaster management authorities",
      "Move to higher ground immediately"
    ];
  } else if (probability >= 50) {
    return [
      "Prepare emergency evacuation plan",
      "Secure important documents and belongings",
      "Monitor weather updates regularly"
    ];
  } else {
    return [
      "Stay alert to weather changes",
      "Keep emergency kit ready",
      "Follow local authority advisories"
    ];
  }
};

/**
 * Returns the color class based on the probability level.
 */
export const getRiskColorClass = (probability) => {
  if (probability >= 70) return 'text-red-600';
  if (probability >= 50) return 'text-orange-600';
  return 'text-green-600';
};

/**
 * Returns the text color class based on the risk category.
 */
export const getCategoryColorClass = (category) => {
  switch (category) {
    case "CRITICAL": return 'text-red-600';
    case "HIGH": return 'text-orange-600';
    case "MEDIUM": return 'text-yellow-600';
    default: return 'text-green-600';
  }
};
