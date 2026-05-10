import externalServices from "../services/externalServices";
import { FLOOD_TOOLTIPS } from "../constants/tooltipConstants";

/**
 * Detects the user's current geolocation. Falls back to a default if unavailable.
 */
export function detectUserLocation(defaultLocation) {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(defaultLocation);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          name: "Your Location",
        }),
      () => resolve(defaultLocation),
      { enableHighAccuracy: true }
    );
  });
}

/**
 * Searches for a location using the GeoApify geocoding service.
 */
export async function searchGeoLocation(query, apiKey) {
  try {
    const data = await externalServices.searchLocation(query);

    if (!data.features || data.features.length === 0) {
      return { error: "Location not found", data: null };
    }

    return { error: null, data };
  } catch (err) {
    return { error: "GeoApify search failed", data: null };
  }
}

/**
 * Reverse geocodes coordinates using the GeoApify service.
 */
export async function reverseGeoLocation(lat, lng, apiKey) {
  try {
    const data = await externalServices.reverseGeocode(lat, lng);
    return { error: null, data };
  } catch (err) {
    return { error: "Reverse Geocoding failed" };
  }
}

/**
 * Fetches the static list of tooltips for the flood dashboard.
 */
export function fetchAllTooltips() {
  return FLOOD_TOOLTIPS;
}

/**
 * Formats latitude and longitude coordinates for display.
 */
export function formatLatLng(lat, lng) {
  if (isNaN(Number(lat)) || isNaN(Number(lng))) return "Detecting Location...";
  return `Lat: ${Number(lat).toFixed(4)}, Lng: ${Number(lng).toFixed(4)}`;
}

