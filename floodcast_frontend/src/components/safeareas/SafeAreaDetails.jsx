import React from "react";
import { CheckCircle2, Navigation, MapPin } from "lucide-react";
import TermTooltip from "../ui/TermTooltip";

/**
 * Component to display details of the selected safe area.
 */
export default function SafeAreaDetails({ selectedLocation }) {
  if (!selectedLocation) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl flex items-center justify-center py-10 text-center px-6">
        <div>
          <MapPin size={28} className="text-slate-300 mx-auto mb-3" />
          <p className="text-[13px] font-medium text-slate-500">
            Select a location from the list to view details and get directions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`shrink-0 mt-0.5 ${selectedLocation.group.color}`}>
            <selectedLocation.group.icon size={18} strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <h4 className="text-[15px] font-bold text-slate-800 tracking-tight leading-tight truncate">
              {selectedLocation.name}
            </h4>
            <p className="text-slate-400 text-[11px] font-medium mt-0.5">
              {selectedLocation.group.label} · Verified safe evacuation point
            </p>
          </div>
        </div>
        <span className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 font-bold text-[9px] uppercase tracking-widest rounded-md border border-emerald-100">
          <CheckCircle2 size={11} strokeWidth={2.5} />
          SECURE
        </span>
      </div>

      <div className="grid grid-cols-3 gap-px bg-slate-100 border-b border-slate-100">
        <div className="bg-white px-5 py-4">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">
            <TermTooltip term="Distance" definition="Straight-line distance from your current pin to this facility." />
          </p>
          <p className="text-[18px] font-bold text-slate-800">{selectedLocation.distance}</p>
        </div>
        <div className="bg-white px-5 py-4">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Flood Risk</p>
          <p className="text-[18px] font-bold text-emerald-600">
            {(Number(selectedLocation?.risk || 0) * 100).toFixed(0)}%
          </p>
        </div>
        <div className="bg-white px-5 py-4">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">
            <TermTooltip term="Scan Radius" definition="We searched a 50 km area around your location to find safe buildings." />
          </p>
          <p className="text-[18px] font-bold text-slate-800">50 km</p>
        </div>
      </div>

      <div className="p-4">
        <button
          onClick={() =>
            window.open(
              `https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.lat},${selectedLocation.lng}`
            )
          }
          className="w-full flex items-center justify-center gap-2 py-3 bg-[#1b7b5a] text-white font-medium text-[13px] rounded-lg shadow-sm hover:bg-[#125c43] transition-colors"
        >
          <Navigation size={15} />
          Get Navigation Directions
        </button>
      </div>
    </div>
  );
}
