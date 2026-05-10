import React from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import MapAutoCenter from "./MapAutoCenter";
import "leaflet/dist/leaflet.css";

/**
 * Renders the leaflet map with user and safe area markers.
 */
export default function SafeAreaMap({
  location,
  filteredLocations,
  selectedLocation,
  setSelectedLocation,
}) {
  // ZERO-CRASH: Prevent map initialization if location data is invalid
  const isValid = location && !isNaN(Number(location.lat)) && !isNaN(Number(location.lng));

  if (!isValid) {
    return (
      <div className="rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center p-10 font-bold text-slate-400 gap-3" style={{ height: 400 }}>
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-400 rounded-full animate-spin" />
        <p className="text-[10px] uppercase tracking-widest text-center px-4">Synchronizing Map Intelligence...</p>
      </div>
    );
  }
  return (
    <div
      className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0"
      style={{ height: 400 }}
    >
      <MapContainer
        center={[location.lat, location.lng]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />
        <MapAutoCenter location={location} selectedLocation={selectedLocation} />

        {/* User location */}
        <Marker position={[location.lat, location.lng]}>
          <Popup>📍 Your Current Location</Popup>
        </Marker>

        {/* Safe zone markers */}
        {filteredLocations.map((loc) => (
          <Marker
            key={loc.id}
            position={[loc.lat, loc.lng]}
            eventHandlers={{ click: () => setSelectedLocation(loc) }}
          >
            <Popup>
              <strong className="text-slate-800">{loc.name}</strong>
              <br />
              <span className={`text-[11px] font-bold ${loc.group.color}`}>
                {loc.group.label}
              </span>
              <br />
              <span className="text-emerald-600 text-[11px] font-bold">
                ✓ Flood-Verified Safe
              </span>
            </Popup>
          </Marker>
        ))}

        {/* Route line */}
        {selectedLocation && (
          <Polyline
            positions={[
              [location.lat, location.lng],
              [selectedLocation.lat, selectedLocation.lng],
            ]}
            pathOptions={{ color: "#10b981", weight: 3, dashArray: "8 6" }}
          />
        )}
      </MapContainer>
    </div>
  );
}
