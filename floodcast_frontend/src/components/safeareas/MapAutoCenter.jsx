import { useEffect } from "react";
import { useMap } from "react-leaflet";

/**
 * Component to handle map auto-panning when the location changes.
 */
export default function MapAutoCenter({ location, selectedLocation }) {
  const map = useMap();
  
  useEffect(() => {
    if (!location) return;
    
    // Defensive number casting
    const lat = selectedLocation ? Number(selectedLocation.lat) : Number(location.lat);
    const lng = selectedLocation ? Number(selectedLocation.lng) : Number(location.lng);

    // ZERO-CRASH: Skip movement if coordinates are NaN or missing
    if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) {
      return;
    }
      
    map.flyTo([lat, lng], selectedLocation ? 15 : 13, { duration: 1 });
  }, [selectedLocation, location, map]);
  
  return null;
}
