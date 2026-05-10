import React, { useState } from "react";
import { X, Search, Map as MapIcon, Loader2, AlertCircle, MapPin } from "lucide-react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { isInsidePakistan, LEAFLET_PAKISTAN_BOUNDS } from "../../utils/locationData";
import { reverseGeoLocation, formatLatLng } from "../../utils/homeHelpers";
import { externalServices } from "../../services/externalServices";

const GEOAPIFY_KEY = import.meta.env.VITE_GEOAPIFY_KEY;

function MapClickHandler({ onSelect }) {
  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      if (isInsidePakistan(lat, lng)) {
        onSelect(lat, lng);
      }
    },
  });
  return null;
}

export default function SearchPopup({ currentLocation, onClose, onUpdate }) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPos, setSelectedPos] = useState({ 
    lat: currentLocation?.lat || 30.3753, 
    lng: currentLocation?.lng || 69.3451 
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    setError(null);

    try {
      const data = await externalServices.searchLocation(query);

      if (!data.features?.length) {
        throw new Error("No locations found. Please try a different name.");
      }

      const f = data.features[0];
      const [lng, lat] = f.geometry.coordinates;

      if (f.properties.country_code !== 'pk' || !isInsidePakistan(lat, lng)) {
        throw new Error("Please select a location specifically within Pakistan boundaries.");
      }

      const newLoc = {
        lat,
        lng,
        name: f.properties.city || f.properties.formatted,
      };

      onUpdate(newLoc);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleMapSelect = async (lat, lng) => {
    setError(null);
    setSelectedPos({ lat, lng });
    
    try {
      const res = await reverseGeoLocation(lat, lng, GEOAPIFY_KEY);
      if (res.data?.features?.length) {
        const f = res.data.features[0];
        if (f.properties.country_code === 'pk') {
          onUpdate({
            lat,
            lng,
            name: formatLatLng(lat, lng),
          });
          onClose();
        } else {
          setError("Outside Pakistan boundaries.");
        }
      }
    } catch (err) {
      setError("Failed to verify location address.");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-xl animate-in fade-in duration-300" onClick={onClose}></div>
      
      {/* ModalContent */}
      <div className="relative w-full max-w-2xl bg-bg-card border border-white/5 rounded-3xl shadow-2xl p-8 overflow-hidden animate-in zoom-in-95 fade-in duration-300">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>

        <div className="mb-8">
          <h2 className="text-3xl font-syne font-black text-white tracking-tighter mb-2">Change Location</h2>
          <p className="text-gray-400 font-medium">Search for a Pakistani district or drop a pin manually.</p>
        </div>

        <form onSubmit={handleSearch} className="relative mb-6">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-primary">
            {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          </div>
          <input
            autoFocus
            type="text"
            placeholder="Search e.g. Lahore, Karachi, Islamabad..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white font-medium placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary/20 transition-all"
          />
        </form>

        {error && (
          <div className="flex items-center space-x-3 bg-danger/10 border border-danger/20 text-danger p-4 rounded-xl mb-6">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        <div className="bg-bg-base/50 rounded-2xl border border-white/5 overflow-hidden group">
          <div className="w-full h-80 relative">
            <MapContainer
              center={[selectedPos.lat, selectedPos.lng]}
              zoom={6}
              className="w-full h-full brightness-90 grayscale-[0.2] transition-all group-hover:brightness-100"
              maxBounds={LEAFLET_PAKISTAN_BOUNDS}
              minZoom={5}
            >
              <TileLayer url="https://{s}.tile.osm.org/{z}/{x}/{y}.png" />
              <MapClickHandler onSelect={handleMapSelect} />
              <Marker position={[selectedPos.lat, selectedPos.lng]}>
                 <div className="p-2 bg-primary rounded-full animate-ping opacity-25"></div>
              </Marker>
            </MapContainer>
            
            <div className="absolute bottom-4 left-4 right-4 bg-bg-card/90 backdrop-blur border border-white/5 p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center text-xs font-bold text-gray-400">
                <MapPin className="w-3 h-3 text-primary mr-2" />
                Selected: {selectedPos.lat.toFixed(4)}, {selectedPos.lng.toFixed(4)}
              </div>
              <span className="text-[10px] uppercase font-black tracking-widest text-primary px-2 py-1 bg-primary/10 rounded-lg">Pakistan Boundaries Only</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
