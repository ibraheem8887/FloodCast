import axios from "axios";

const GEOAPIFY_KEY = import.meta.env.VITE_GEOAPIFY_KEY;

export const externalServices = {
  /**
   * Fetch 7-day rainfall and weather forecast from Open-Meteo
   */
  getRainfallForecast: async (lat, lng) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,precipitation,relative_humidity_2m&timezone=auto`;
    const response = await axios.get(url);
    return response.data;
  },

  /**
   * Search for a location in Pakistan using Geoapify Geocoding API
   */
  searchLocation: async (query) => {
    const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(query)}&apiKey=${GEOAPIFY_KEY}&filter=countrycode:pk`;
    const response = await axios.get(url);
    return response.data;
  },

  /**
   * Reverse Geocode coordinates to an address using Geoapify
   */
  reverseGeocode: async (lat, lng) => {
    const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&apiKey=${GEOAPIFY_KEY}`;
    const response = await axios.get(url);
    return response.data;
  },

  /**
   * Photon Geocoding Engine (Komoot)
   */
  photonGeocode: async (query) => {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10&bbox=60.5,23.5,77.8,37.1`;
    const response = await axios.get(url);
    return response.data;
  },

  /**
   * Nominatim Geocoding (OpenStreetMap)
   */
  nominatimGeocode: async (query) => {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=8&addressdetails=1`;
    const response = await axios.get(url, {
      headers: { "Accept-Language": "en" }
    });
    return response.data;
  },

  /**
   * Geoapify Places API for specific categories
   */
  getGeoapifyPlaces: async (categoriesStr, lat, lng, radius = 50000, limit = 40) => {
    const url = `https://api.geoapify.com/v2/places?categories=${categoriesStr}&filter=circle:${lng},${lat},${radius}&limit=${limit}&apiKey=${GEOAPIFY_KEY}`;
    const response = await axios.get(url);
    return response.data;
  }
};

export default externalServices;
