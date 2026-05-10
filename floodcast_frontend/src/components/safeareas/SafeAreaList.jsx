import React from "react";
import { AlertTriangle, MapPin, CheckCircle2 } from "lucide-react";
import { CATEGORY_GROUPS } from "../../constants/safeAreaConstants";

/**
 * Renders the list of safe areas with filters and loading states.
 */
export default function SafeAreaList({
  activeFilter,
  loading,
  scanProgress,
  scanTotal,
  error,
  filteredLocations,
  selectedLocation,
  setSelectedLocation,
}) {
  const currentGroupLabel = CATEGORY_GROUPS.find((g) => g.id === activeFilter)?.label;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm h-full flex flex-col">
      {/* List Header */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-4">
        <h3 className="text-[13px] font-bold text-slate-800">
          {activeFilter === "all" ? "All Verified Zones" : currentGroupLabel}
        </h3>
        <p className="text-slate-500 text-[11px] font-medium mt-0.5">
          {loading
            ? `Scanning… ${scanProgress} of ${scanTotal} checked`
            : `${filteredLocations.length} locations found`}
        </p>
        
        {/* Progress bar while loading */}
        {loading && scanTotal > 0 && (
          <div className="mt-2.5 w-full h-1 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${(scanProgress / scanTotal) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* List Items */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 min-h-[350px]">
        {error ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center px-4">
            <AlertTriangle size={20} className="text-amber-500" />
            <p className="text-[12px] text-slate-500 font-medium">{error}</p>
          </div>
        ) : filteredLocations.length === 0 && !loading ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center px-4">
            <MapPin size={24} className="text-slate-300" />
            <p className="text-[12px] text-slate-500 font-medium">
              No verified safe buildings found within 50 km.
            </p>
          </div>
        ) : (
          <>
            {filteredLocations.map((loc) => {
              const Icon = loc.group.icon;
              const isSelected = selectedLocation?.id === loc.id;
              return (
                <button
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  className={`w-full text-left px-5 py-3.5 transition-colors ${
                    isSelected ? "bg-emerald-50" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Category Icon */}
                    <div className={`shrink-0 mt-0.5 ${loc.group.color}`}>
                      <Icon size={15} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-bold text-[13px] leading-tight truncate ${
                          isSelected ? "text-emerald-900" : "text-slate-800"
                        }`}
                      >
                        {loc.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-slate-400 font-medium">
                          {loc.distance}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider ${loc.group.color}`}>
                          {loc.group.label}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 flex items-center gap-1 text-emerald-600 mt-0.5">
                      <CheckCircle2 size={12} strokeWidth={3} />
                    </span>
                  </div>
                </button>
              );
            })}
            
            {/* Loading shimmer rows */}
            {loading && (
              <>
                {[...Array(3)].map((_, i) => (
                  <div key={`shimmer-${i}`} className="px-5 py-3.5 animate-pulse">
                    <div className="flex items-start gap-3">
                      <div className="w-4 h-4 bg-slate-200 rounded mt-0.5" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 bg-slate-200 rounded w-3/4" />
                        <div className="h-2.5 bg-slate-100 rounded w-1/4" />
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
