import externalServices from "../services/externalServices";
import { isInsidePakistan } from "./locationData";

// Cache for geocoding results
const cache = new Map();

/**
 * Pre-processes the search query for better Pakistan-specific results.
 */
export function prepareQuery(q) {
  let low = q.toLowerCase().trim();
  // Shortcuts
  low = low.replace(/\blhr\b/g, "lahore")
           .replace(/\bfsd\b/g, "faisalabad")
           .replace(/\bisb\b/g, "islamabad")
           .replace(/\bkhi\b/g, "karachi")
           .replace(/\buni\b/g, "university");
  // Boost Landmark
  if (low.includes("fast") && !low.includes("university")) {
    low = low.replace(/\bfast\b/g, "fast university pakistan");
  }
  return low;
}

/**
 * Parallel geocoding engine using Photon and Nominatim.
 */
export async function smartSuggest(input) {
  if (!input || input.length < 2) return [];
  const query = prepareQuery(input);
  if (cache.has(query)) return cache.get(query);

  try {
    const [pRes, nRes] = await Promise.allSettled([
      externalServices.photonGeocode(query),
      externalServices.nominatimGeocode(query + " Pakistan")
    ]);

    let finalResults = [];

    // Process Photon results
    if (pRes.status === "fulfilled") {
      const pData = pRes.value;
      (pData.features || []).forEach(f => {
        const p = f.properties || {};
        finalResults.push({
          id: p.osm_id || Math.random(),
          lat: f.geometry.coordinates[1],
          lon: f.geometry.coordinates[0],
          name: p.name || p.city || "Point",
          crumb: [p.city || p.town, p.state].filter(Boolean).slice(0, 2).join(", "),
          source: "photon"
        });
      });
    }

    // Process Nominatim results
    if (nRes.status === "fulfilled") {
      const nData = nRes.value;
      nData.forEach(p => {
        const a = p.address || {};
        finalResults.push({
          id: p.place_id,
          lat: parseFloat(p.lat),
          lon: parseFloat(p.lon),
          name: a.amenity || a.university || a.hospital || a.road || p.display_name.split(",")[0],
          crumb: [a.suburb || a.neighbourhood, a.city || a.town].filter(Boolean).slice(0, 2).join(", "),
          source: "nominatim"
        });
      });
    }

    // Deduplicate and filter by Pakistan boundary
    const seen = new Set();
    finalResults = finalResults.filter(r => {
      if (!isInsidePakistan(r.lat, r.lon)) return false;
      const key = `${r.lat.toFixed(3)}-${r.lon.toFixed(3)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Rank results
    const lowQuery = query.toLowerCase();
    finalResults.sort((a,b) => {
      const aMatch = a.name.toLowerCase().includes(lowQuery) ? 1 : 0;
      const bMatch = b.name.toLowerCase().includes(lowQuery) ? 1 : 0;
      return bMatch - aMatch;
    });

    const result = finalResults.slice(0, 10);
    cache.set(query, result);
    return result;

  } catch (err) {
    console.error("Geocoding failure:", err);
    return [];
  }
}

/**
 * Reverse geocodes coordinates to a location name.
 */
export async function reverseGeocode(lat, lng) {
  try {
    const data = await externalServices.reverseGeocode(lat, lng);
    const features = data.features || [];
    
    if (features.length === 0) {
      return { name: `${(+lat).toFixed(4)}, ${(+lng).toFixed(4)}`, country: null };
    }

    const p = features[0].properties || {};
    return {
      name: p.name || p.formatted || p.address_line1 || `${(+lat).toFixed(4)}, ${(+lng).toFixed(4)}`,
      country: p.country_code?.toLowerCase()
    };
  } catch (err) {
    throw err;
  }
}
