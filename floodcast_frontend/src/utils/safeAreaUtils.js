import { CATEGORY_GROUPS, ALWAYS_PUBLIC_GROUPS, GOVT_KEYWORDS } from "../constants/safeAreaConstants";

/**
 * Checks if a place is a government or public institution based on keywords and category.
 */
export function isGovernmentOrPublic(place, group) {
  // Police, fire, NGO/shelter, civic (mosque/govt office) are always public
  if (ALWAYS_PUBLIC_GROUPS.includes(group.id)) return true;

  const name = (
    place.properties.name ||
    place.properties.address_line1 ||
    ""
  ).toLowerCase();

  return GOVT_KEYWORDS.some(kw => name.includes(kw));
}

/**
 * Resolves a Geoapify feature back to a category group.
 */
export function resolveGroup(place) {
  const cats = place.properties.categories || [];
  for (const group of CATEGORY_GROUPS) {
    if (group.id === "all") continue;
    if (group.geoapifyCategories.some(gc => cats.some(c => c.startsWith(gc)))) {
      return group;
    }
  }
  return CATEGORY_GROUPS.find(g => g.id === "civic") || CATEGORY_GROUPS[0];
}

/**
 * Calculates the distance between two geographical points using the Haversine formula.
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
