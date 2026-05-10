import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import "leaflet/dist/leaflet.css";
import { isInsidePakistan } from "../../utils/locationData";
import { smartSuggest, reverseGeocode } from "../../utils/geocodingUtils";
import SearchLocationSidebar from "./SearchLocationSidebar";
import SearchLocationMap from "./SearchLocationMap";

/**
 * Main SearchLocation component: A modal for updating the current geocontext.
 */
export default function SearchLocation({ currentLocation, onLocationUpdate, isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [status, setStatus] = useState("idle");
  const [pinning, setPinning] = useState(false);
  const [pinMsg, setPinMsg] = useState("");
  const [selected, setSelected] = useState(currentLocation);
  const [flyTo, setFlyTo] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const timer = useRef(null);
  const inputRef = useRef(null);

  // Reset state when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setSuggestions([]);
    setStatus("idle");
    setSelected(currentLocation);
    setConfirmed(false);
    setFlyTo(null);
    setTimeout(() => inputRef.current?.focus(), 150);
  }, [isOpen, currentLocation]);

  // Handle search query with debounce
  useEffect(() => {
    clearTimeout(timer.current);
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setStatus("idle");
      return;
    }

    setStatus("loading");
    timer.current = setTimeout(async () => {
      try {
        const data = await smartSuggest(query);
        setSuggestions(data);
        setStatus(data.length ? "ok" : "empty");
      } catch (err) {
        setStatus("error");
      }
    }, 280);

    return () => clearTimeout(timer.current);
  }, [query]);

  // Pick a suggestion from the list
  const pick = useCallback((suggestion) => {
    const loc = { lat: suggestion.lat, lng: suggestion.lon, name: suggestion.name };
    setQuery(suggestion.name);
    setSuggestions([]);
    setSelected(loc);
    setFlyTo([suggestion.lat, suggestion.lon]);
    onLocationUpdate(loc);
  }, [onLocationUpdate]);

  // Handle manual map click to pin location
  const handleMapClick = useCallback(async (lat, lng) => {
    if (!isInsidePakistan(lat, lng)) {
      setPinMsg("Outside Pakistan bounds.");
      setTimeout(() => setPinMsg(""), 3000);
      return;
    }

    setPinning(true);
    setPinMsg("");
    setFlyTo([lat, lng]);

    try {
      const { name, country } = await reverseGeocode(lat, lng);
      
      if (country && country !== "pk") {
        setPinMsg("Outside Pakistan boundary.");
        return;
      }

      const loc = { lat, lng, name };
      setSelected(loc);
      setQuery(name);
      onLocationUpdate(loc);
    } catch (err) {
      // Fallback to coordinates if reverse geocoding fails
      const coordName = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      const loc = { lat, lng, name: coordName };
      setSelected(loc);
      setQuery(coordName);
      onLocationUpdate(loc);
      setPinMsg(""); 
    } finally {
      setPinning(false);
    }
  }, [onLocationUpdate]);

  // Confirm selection and close modal
  const confirm = useCallback(() => {
    setConfirmed(true);
    setTimeout(() => {
      onLocationUpdate(selected);
      onClose();
    }, 260);
  }, [selected, onLocationUpdate, onClose]);

  if (!isOpen) return null;

  const marker = flyTo || [selected?.lat ?? currentLocation.lat, selected?.lng ?? currentLocation.lng];

  return createPortal(
    <>
      <style>{`
        .sl-bg { position: fixed; inset: 0; z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(2, 6, 23, .6); backdrop-filter: blur(10px); animation: fIn .2s ease; }
        @keyframes fIn { from { opacity: 0; } to { opacity: 1; } }
        .sl-card { width: 100%; max-width: 940px; height: min(90vh, 600px); background: #fff; border-radius: 18px; display: flex; overflow: hidden; box-shadow: 0 20px 60px rgba(0, 0, 0, .22); animation: uIn .25s ease-out; }
        @keyframes uIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: none; } }
        .sl-left { width: 320px; flex-shrink: 0; display: flex; flex-direction: column; border-right: 1px solid #f1f5f9; }
        .sl-inp { width: 100%; padding: 9px 34px; font-size: 13px; font-weight: 500; color: #0f172a; background: #f8fafc; border: 1.5px solid #e9eef5; border-radius: 10px; outline: none; transition: all .15s; }
        .sl-inp:focus { border-color: #2563eb; background: #fff; box-shadow: 0 0 0 3px rgba(37, 99, 235, .1); }
        .sl-row { width: 100%; text-align: left; display: flex; align-items: center; gap: 9px; padding: 8px; border-radius: 9px; border: none; background: transparent; cursor: pointer; transition: background .1s; }
        .sl-row:hover { background: #f8fafc; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin .75s linear infinite; display: inline-block; }
        .sl-btn { width: 100%; padding: 13px; font-size: 13px; font-weight: 700; color: #fff; border: none; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all .2s; }
        .sl-btn:active:not(:disabled) { transform: scale(.98); }
      `}</style>

      <div className="sl-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="sl-card" onClick={(e) => e.stopPropagation()}>
          <SearchLocationSidebar
            onClose={onClose}
            query={query}
            setQuery={setQuery}
            status={status}
            inputRef={inputRef}
            pinMsg={pinMsg}
            suggestions={suggestions}
            pick={pick}
            busy={pinning}
            selected={selected}
            confirmed={confirmed}
            confirm={confirm}
          />
          <SearchLocationMap
            currentLocation={currentLocation}
            marker={marker}
            flyTo={flyTo}
            handleMapClick={handleMapClick}
          />
        </div>
      </div>
    </>,
    document.body
  );
}