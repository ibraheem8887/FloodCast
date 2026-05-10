import React, { useState } from "react";
import { Activity, CloudRain, ShieldCheck, BarChart3, MapPin } from "lucide-react";
import FloodPrediction from "../components/predictions/FloodPrediction";
import RainfallPrediction from "../components/predictions/RainfallPrediction";
import SafeAreas from "../components/safeareas/SafeAreas";
import SustainabilityAnalysis from "../components/sustainability/SustainabilityAnalysis";
import SearchLocation from "../components/ui/SearchLocation";
import ErrorBoundary from "../components/ui/ErrorBoundary";
import FloodHistoryHistogram from "../components/flood/FloodHistoryHistogram";

export default function ModuleDashboard({ user, location, setLocation, isModalOpen }) {
  const [activeTab, setActiveTab] = useState("flood");
  const [showSearch, setShowSearch] = useState(false);
  // Track which tabs have been visited — once visited, component stays mounted
  const [visited, setVisited] = useState(new Set(["flood"]));

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setVisited(prev => new Set([...prev, tabId]));
  };

  const tabs = [
    { id: "flood", label: "Flood", icon: Activity, color: "text-blue-600" },
    { id: "rain", label: "Rainfall", icon: CloudRain, color: "text-sky-500" },
    { id: "safety", label: "Safety", icon: ShieldCheck, color: "text-emerald-600" },
    { id: "sustain", label: "Sustain", icon: BarChart3, color: "text-indigo-600" },
  ];

  if (!location) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white space-y-4">
      <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
      <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Resyncing Regional Context...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-32 overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        body { font-family: 'Outfit', sans-serif; cursor: default; }
      `}</style>

      {/* 📍 PREMIUM SUB-HEADER & TAB CONTROLLER */}
      {/* 🧩 QA RULE: Hide Location Bar if activeTab is "sustain" */}
      <div className="sticky top-0 z-[100] bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Region Badge (Conditional visibility) */}
          <div className={`flex items-center gap-3 transition-all duration-500 ${activeTab === 'sustain' ? 'opacity-0 scale-95 pointer-events-none w-0 h-0 overflow-hidden md:w-auto md:h-auto' : 'opacity-100 scale-100'}`}>
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
              <MapPin size={18} strokeWidth={2.5} />
            </div>
            <div className="flex flex-col">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Live Feed</div>
              <div className="flex items-center gap-2">
                <h2 className="text-[17px] font-black text-slate-900 tracking-tight leading-none pt-0.5">{location.name}</h2>
                <button
                  onClick={() => setShowSearch(true)}
                  className="ml-2 px-2.5 py-1 bg-slate-100 text-slate-500 hover:bg-slate-800 hover:text-white rounded-[6px] text-[9px] font-black uppercase tracking-widest transition-all"
                >
                  Override
                </button>
              </div>
            </div>
          </div>

          {/* 🚀 FLAT SEGMENTED TAB RAIL */}
          <div className="relative bg-slate-50 p-1 rounded-2xl flex items-center gap-1 border border-slate-200/50">
            {/* Background Slider */}
            <div
              className="absolute top-1 bottom-1 bg-white border border-slate-100 rounded-xl shadow-sm transition-all duration-300 ease-out"
              style={{
                left: `calc(4px + ${(tabs.findIndex(t => t.id === activeTab) / tabs.length) * 100}%)`,
                width: `calc(${100 / tabs.length}% - 8px)`
              }}
            />

            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`relative z-10 flex-1 px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200 ${
                  activeTab === tab.id ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                <tab.icon size={16} strokeWidth={activeTab === tab.id ? 2.5 : 2} className={activeTab === tab.id ? tab.color : "opacity-70"} />
                <span className="text-[11px] font-black uppercase tracking-widest whitespace-nowrap">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SEARCH OVERLAY */}
      <SearchLocation
        currentLocation={location}
        onLocationUpdate={setLocation}
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
      />

      {/* 🚀 MAIN ANALYSIS WORKSPACE */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 min-h-[600px] relative overflow-hidden">

          {/* Decoration blob — clipped inside overflow-hidden parent */}
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-blue-50/40 rounded-full blur-[80px] pointer-events-none" />

          <div className="relative z-10 p-6 sm:p-10">
            <div className="animate-in fade-in duration-500">
                  {/* Lazy mount: only render once visited, then keep alive with display:none */}
                  {visited.has("flood") && (
                    <div style={{ display: activeTab === "flood" ? "block" : "none" }} className="flex flex-col gap-16">
                      <ErrorBoundary><FloodPrediction location={location} user={user} /></ErrorBoundary>
                      <div className="mt-16 pt-16 border-t border-slate-200/60">
                        <ErrorBoundary>
                          <FloodHistoryHistogram lat={location?.lat} lon={location?.lng} />
                        </ErrorBoundary>
                      </div>
                    </div>
                  )}
                  {visited.has("rain") && (
                    <div style={{ display: activeTab === "rain" ? "block" : "none" }}>
                      <ErrorBoundary><RainfallPrediction location={location} /></ErrorBoundary>
                    </div>
                  )}
                  {visited.has("safety") && (
                    <div style={{ display: activeTab === "safety" ? "block" : "none" }}>
                      <ErrorBoundary><SafeAreas location={location} /></ErrorBoundary>
                    </div>
                  )}
                  {visited.has("sustain") && (
                    <div style={{ display: activeTab === "sustain" ? "block" : "none" }}>
                      <ErrorBoundary><SustainabilityAnalysis location={location} /></ErrorBoundary>
                    </div>
                  )}
                </div>
          </div>
        </div>
      </main>
    </div>
  );
}
