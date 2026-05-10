// locationData.js

// Approximate Bounding Box for Pakistan
export const PAKISTAN_BOUNDS = {
  latMin: 23.6,
  latMax: 37.1,
  lngMin: 60.8,
  lngMax: 79.5
};

// Leaflet format: [[latMin, lngMin], [latMax, lngMax]]
export const LEAFLET_PAKISTAN_BOUNDS = [
  [23.6, 60.8], // Southwest
  [37.1, 79.5]  // Northeast
];

/**
 * Checks if coordinates are within the approximate bounding box of Pakistan.
 */
export function isInsidePakistan(lat, lng) {
  return (
    lat >= PAKISTAN_BOUNDS.latMin &&
    lat <= PAKISTAN_BOUNDS.latMax &&
    lng >= PAKISTAN_BOUNDS.lngMin &&
    lng <= PAKISTAN_BOUNDS.lngMax
  );
}
