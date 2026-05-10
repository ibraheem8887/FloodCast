import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import { LEAFLET_PAKISTAN_BOUNDS } from "../../utils/locationData";

/**
 * Component to handle map auto-panning in SearchLocation.
 */
function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (!center || isNaN(center[0]) || isNaN(center[1])) return;
    map.flyTo(center, 14, { duration: 0.6 });
  }, [center, map]);
  return null;
}

/**
 * Component to handle map click events in SearchLocation.
 */
function ClickHandler({ onClick }) {
  useMapEvents({
    click: (e) => onClick(e.latlng.lat, e.latlng.lng)
  });
  return null;
}

export default function SearchLocationMap({
  currentLocation,
  marker,
  flyTo,
  handleMapClick
}) {
  // ZERO-CRASH: Ensure center is valid before rendering MapContainer
  const mapCenter = [
    !isNaN(Number(currentLocation.lat)) ? Number(currentLocation.lat) : 30.3753,
    !isNaN(Number(currentLocation.lng)) ? Number(currentLocation.lng) : 69.3451
  ];

  const markerPos = [
    !isNaN(Number(marker[0])) ? Number(marker[0]) : mapCenter[0],
    !isNaN(Number(marker[1])) ? Number(marker[1]) : mapCenter[1]
  ];

  return (
    <div style={{ flex: 1, position: "relative" }}>
      <MapContainer
        center={mapCenter}
        zoom={6}
        style={{ height: "100%", width: "100%" }}
        maxBounds={LEAFLET_PAKISTAN_BOUNDS}
        maxBoundsViscosity={1}
        minZoom={5}
        zoomControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {flyTo && <FlyTo center={flyTo} />}
        <ClickHandler onClick={handleMapClick} />
        <Marker position={markerPos} />
      </MapContainer>
      <div style={{
        position: "absolute",
        top: 12,
        left: 12,
        zIndex: 1000,
        background: "#fff",
        padding: "6px 12px",
        borderRadius: 8,
        fontSize: 11,
        fontWeight: 700,
        boxShadow: "0 2px 8px rgba(0,0,0,.1)"
      }}>
        📍 Tap map to pin manually
      </div>
    </div>
  );
}
