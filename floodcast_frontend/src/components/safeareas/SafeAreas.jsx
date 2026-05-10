import React, { useState, useEffect, useRef, useMemo } from "react";
import { HelpCircle, ShieldCheck } from "lucide-react";
import externalServices from "../../services/externalServices";
import predictionService from "../../services/predictionService";
import ModuleToolkit from "../ui/ModuleToolkit";
import SafeAreaList from "./SafeAreaList";
import SafeAreaMap from "./SafeAreaMap";
import SafeAreaDetails from "./SafeAreaDetails";
import { CATEGORY_GROUPS, ALL_GEOAPIFY_CATEGORIES } from "../../constants/safeAreaConstants";
import { isGovernmentOrPublic, resolveGroup, calculateDistance } from "../../utils/safeAreaUtils";

/**
 * Main SafeAreas component: Coordinates scanning for safe zones and displaying them.
 */
export default function SafeAreas({ location }) {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [safeLocations, setSafeLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showToolkit, setShowToolkit] = useState(false);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [scanProgress, setScanProgress] = useState(0);
  const [scanTotal, setScanTotal] = useState(0);
  const abortRef = useRef(false);

  useEffect(() => {
    if (!location) return;

    abortRef.current = false;
    setSafeLocations([]);
    setSelectedLocation(null);
    setError(null);
    setScanProgress(0);
    setScanTotal(0);
    setLoading(true);
    setActiveFilter("all");

    const fetchSafeAreas = async () => {
      try {
        const categoriesStr = ALL_GEOAPIFY_CATEGORIES.join(",");
        const data = await externalServices.getGeoapifyPlaces(categoriesStr, location.lat, location.lng);
        const places = data.features || [];

        if (places.length === 0) {
          setSafeLocations([]);
          setLoading(false);
          return;
        }

        setScanTotal(places.length);

        let done = 0;
        const results = [];

        // Stream results as they come in
        await Promise.all(
          places.map(async (place) => {
            if (abortRef.current || !place?.geometry?.coordinates) {
              done++;
              setScanProgress(done);
              return;
            }
            const pLng = Number(place.geometry.coordinates[0]);
            const pLat = Number(place.geometry.coordinates[1]);
            
            if (isNaN(pLat) || isNaN(pLng)) {
              done++;
              setScanProgress(done);
              return;
            }
            const pName =
              place.properties.name ||
              place.properties.formatted ||
              place.properties.address_line1 ||
              "Public Facility";
            const group = resolveGroup(place);

            // Filter for public/govt institutions
            if (!isGovernmentOrPublic(place, group)) {
              done++;
              setScanProgress(done);
              return;
            }

            try {
              const predRes = await predictionService.getPrediction(`${pLat}, ${pLng}`);
              
              // NEW API RESPONSE SHAPE
              const day1 = predRes?.data?.data?.day_1_prediction || {};
              const prob = typeof day1.confidence_score === "number" ? day1.confidence_score : 1.0;
              
              if (prob < 0.45) {
                const rawDist = place.properties?.distance
                  ? Number(place.properties.distance) / 1000
                  : calculateDistance(location.lat, location.lng, pLat, pLng);

                const entry = {
                  id: place.properties?.place_id || Math.random().toString(),
                  name: pName,
                  lat: pLat,
                  lng: pLng,
                  distance: (Number(rawDist) || 0).toFixed(1) + " km",
                  distanceNum: parseFloat((Number(rawDist) || 0).toFixed(1)),
                  risk: Math.round(prob * 100),
                  group,
                };
                results.push(entry);
                // Update state progressively (streaming effect)
                setSafeLocations([...results].sort((a, b) => a.distanceNum - b.distanceNum));
              }
            } catch (err) {
              // Silently skip failed individual prediction checks
            } finally {
              done++;
              setScanProgress(done);
            }
          })
        );
      } catch (err) {
        setError(
          `Scan failed: ${err.response?.data?.message || err.message}. Make sure backend is running.`
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSafeAreas();

    return () => {
      abortRef.current = true;
    };
  }, [location]);

  // Performance optimized filtering
  const filteredLocations = useMemo(() => {
    return activeFilter === "all"
      ? safeLocations
      : safeLocations.filter((loc) => loc.group.id === activeFilter);
  }, [safeLocations, activeFilter]);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
              Safety <span className="text-emerald-500">Zones.</span>
            </h2>
            <button
              onClick={() => setShowToolkit(true)}
              className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 text-slate-400 hover:text-slate-700 hover:border-slate-200 flex items-center justify-center transition-all shadow-sm"
            >
              <HelpCircle size={17} strokeWidth={2.5} />
            </button>
          </div>
          <p className="text-slate-500 text-[13px] font-medium mt-1.5">
            Flood-verified evacuation points near your location
          </p>
        </div>

        {/* Live status counter */}
        <div className="flex items-center gap-2.5 px-4 py-2.5 bg-emerald-50 border border-emerald-100 rounded-xl">
          <ShieldCheck size={16} className="text-emerald-600" />
          <span className="text-[13px] font-bold text-emerald-700">
            {loading
              ? scanTotal > 0
                ? `Scanning ${scanProgress}/${scanTotal}…`
                : "Starting scan…"
              : `${safeLocations.length} Verified Zones`}
          </span>
        </div>
      </div>

      <ModuleToolkit
        isOpen={showToolkit}
        onClose={() => setShowToolkit(false)}
        title="Safety Guide"
        description="Knowing where to go when the water rises is the most important part of your safety plan."
        items={[
          { t: "Verified Safe Buildings", d: "We scan hospitals, schools, police stations, fire stations, relief shelters, and mosques — all heavy-built public structures that resist flood pressure.", hint: "Click any card on the left to see it on the map." },
          { t: "Flood Risk Filter", d: "Every location is individually verified by our ML model. If the flood probability exceeds 45%, the site is excluded from results for your safety.", hint: "Look for the green SECURE badge on each card." },
          { t: "Navigation", d: "Click 'Get Directions' to open Google Maps and guide you to the safest route even if it's raining.", hint: "Screenshot the address in case your battery is low." },
        ]}
      />

      {/* Category Filter Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {CATEGORY_GROUPS.map((group) => {
          const isActive = activeFilter === group.id;
          const count =
            group.id === "all"
              ? safeLocations.length
              : safeLocations.filter((l) => l.group.id === group.id).length;
          return (
            <button
              key={group.id}
              onClick={() => setActiveFilter(group.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border ${
                isActive
                  ? `${group.activeBg} border-transparent shadow-sm`
                  : "bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              <group.icon size={12} strokeWidth={2.5} />
              {group.label}
              {!loading && (
                <span className={`ml-0.5 ${isActive ? "opacity-70" : "opacity-50"}`}>
                  ({count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <SafeAreaList
            activeFilter={activeFilter}
            loading={loading}
            scanProgress={scanProgress}
            scanTotal={scanTotal}
            error={error}
            filteredLocations={filteredLocations}
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
          />
        </div>

        <div className="lg:col-span-2 flex flex-col gap-5">
          <SafeAreaMap
            location={location}
            filteredLocations={filteredLocations}
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
          />
          <SafeAreaDetails selectedLocation={selectedLocation} />
        </div>
      </div>
    </div>
  );
}
