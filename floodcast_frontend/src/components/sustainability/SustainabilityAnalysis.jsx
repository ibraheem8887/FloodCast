import React, { useState, useEffect, useCallback, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { HelpCircle, MapPin, Loader2 } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { isInsidePakistan, LEAFLET_PAKISTAN_BOUNDS } from "../../utils/locationData";
import ModuleToolkit from "../ui/ModuleToolkit";
import sustainabilityService from "../../services/sustainabilityService";
import { SUSTAINABILITY_TOOLKIT } from "../../constants/sustainabilityConstants";
import SustainabilityResults from "./SustainabilityResults";

/**
 * Internal component to handle map clicks.
 */
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

/**
 * SustainabilityAnalysis component: Provides land suitability assessment for urban development.
 */
export default function SustainabilityAnalysis({ location: initialLocation }) {
  const [selectedLat, setSelectedLat] = useState("");
  const [selectedLng, setSelectedLng] = useState("");
  const [inputCoords, setInputCoords] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showToolkit, setShowToolkit] = useState(false);
  const [error, setError] = useState(null);

  // Sync with initialLocation (from SafeAreas or Home)
  useEffect(() => {
    if (initialLocation && !selectedLat && !selectedLng) {
      const lat = Number(initialLocation.lat);
      const lng = Number(initialLocation.lng);
      
      if (!isNaN(lat) && !isNaN(lng)) {
        setSelectedLat(lat.toString());
        setSelectedLng(lng.toString());
        setInputCoords(`${(Number(lat) || 0).toFixed(6)}, ${(Number(lng) || 0).toFixed(6)}`);
      }
    }
  }, [initialLocation, selectedLat, selectedLng]);

  // Handle location selection from map
  const handleMapSelect = useCallback((lat, lng) => {
    if (!isInsidePakistan(lat, lng)) {
      setError("Please select a location within Pakistan bounds.");
      return;
    }
    setError(null);
    setSelectedLat(lat.toString());
    setSelectedLng(lng.toString());
    setInputCoords(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
  }, []);

  // Handle manual coordinate input
  const handleManualSearch = (e) => {
    if (e) e.preventDefault();
    if (!inputCoords.trim()) return;

    const parts = inputCoords.split(",");
    if (parts.length === 2) {
      const latRaw = parts[0].trim();
      const lngRaw = parts[1].trim();
      const lat = parseFloat(latRaw);
      const lng = parseFloat(lngRaw);

      if (!isNaN(lat) && !isNaN(lng) && latRaw !== "" && lngRaw !== "") {
        if (!isInsidePakistan(lat, lng)) {
          setError("Please select a location within Pakistan bounds.");
          return;
        }
        setError(null);
        setSelectedLat(lat.toString());
        setSelectedLng(lng.toString());
      } else {
        setError("Invalid coordinates. Use 'lat, lng' format (e.g. 30.1, 69.5).");
      }
    } else {
      setError("Please enter coordinates in 'latitude, longitude' format.");
    }
  };

  // Run the suitability analysis API
  const handleAnalyze = async () => {
    if (!selectedLat || !selectedLng) {
      setError("Please select a location first.");
      return;
    }
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await sustainabilityService.getSuitabilityAnalysis(`${selectedLat}, ${selectedLng}`);
      setResults(res.data);
    } catch (err) {
      setError(`Analysis failed: ${err.response?.data?.error || err.message}. Make sure the dataset engine is running.`);
    } finally {
      setLoading(false);
    }
  };

  const mapCenter = useMemo(() => {
    const lat = Number(selectedLat);
    const lng = Number(selectedLng);
    return (!isNaN(lat) && !isNaN(lng) && lat !== 0) ? [lat, lng] : [30.3753, 69.3451];
  }, [selectedLat, selectedLng]);

  return (
    <div className="w-full">
      {/* ─── Header ─── */}
      <div className="mb-10">
        <div className="flex items-center gap-3">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
            Sustainability <span className="text-indigo-500">Insight.</span>
          </h2>
          <button 
            onClick={() => setShowToolkit(true)} 
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-all shadow-sm"
          >
            <HelpCircle size={17} strokeWidth={2.5} />
          </button>
        </div>
        <p className="text-slate-400 font-medium mt-3 text-sm leading-relaxed">
          Click on the map or enter coordinates to check if land is safe for construction or urban development.
        </p>
      </div>

      <ModuleToolkit 
        isOpen={showToolkit} 
        onClose={() => setShowToolkit(false)} 
        title={SUSTAINABILITY_TOOLKIT.title}
        description={SUSTAINABILITY_TOOLKIT.description}
        items={SUSTAINABILITY_TOOLKIT.items}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ─── LEFT: Map + Input ─── */}
        <div className="bg-white border border-slate-100 rounded-[40px] overflow-hidden shadow-sm flex flex-col">
          {/* Panel header */}
          <div className="px-8 py-7 border-b border-slate-50">
            <h3 className="font-black text-slate-900 text-lg tracking-tight">Select Target Location</h3>
            <p className="text-slate-400 text-sm font-medium mt-1">Drop a pin on the map or type coordinates below.</p>
          </div>

          <div className="p-6 flex flex-col gap-5 flex-1">
            {/* Coordinate input */}
            <form onSubmit={handleManualSearch} className="flex gap-3">
              <div className="relative flex-1">
                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="text"
                  placeholder="30.3753, 69.3451"
                  value={inputCoords}
                  onChange={(e) => setInputCoords(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-mono font-bold text-slate-700 focus:outline-none focus:border-indigo-300 focus:bg-white transition-all"
                />
              </div>
              <button 
                type="button" 
                onClick={handleManualSearch} 
                className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-sm"
              >
                Set
              </button>
            </form>

            {error && (
              <p className="text-red-500 text-xs font-bold text-center">{error}</p>
            )}

            {/* Map */}
            <div className="flex-1 rounded-[28px] overflow-hidden border border-slate-100 relative z-0" style={{ minHeight: 280 }}>
              <MapContainer 
                center={mapCenter} 
                zoom={6} 
                scrollWheelZoom 
                style={{ height: "100%", width: "100%" }} 
                maxBounds={LEAFLET_PAKISTAN_BOUNDS} 
                maxBoundsViscosity={1.0} 
                minZoom={5}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapClickHandler onLocationSelect={handleMapSelect} />
                {selectedLat && selectedLng && !isNaN(parseFloat(selectedLat)) && !isNaN(parseFloat(selectedLng)) && (
                  <Marker position={[parseFloat(selectedLat), parseFloat(selectedLng)]}>
                    <Popup>Target Location</Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>

            {/* Analyze button */}
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className={`w-full py-4 rounded-full font-black uppercase tracking-widest text-[11px] transition-all shadow-lg flex items-center justify-center gap-2 ${
                loading ? "bg-slate-100 text-slate-400 cursor-not-allowed" : "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02] active:scale-98 shadow-indigo-200"
              }`}
            >
              {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing Dataset…</> : "Analyze This Location"}
            </button>
          </div>
        </div>

        {/* ─── RIGHT: Results ─── */}
        <SustainabilityResults results={results} />

      </div>
    </div>
  );
}
