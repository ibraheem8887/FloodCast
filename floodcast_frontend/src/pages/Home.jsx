import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Search, Activity, CloudRain, ShieldCheck, BarChart3, ArrowRight, Settings, Info } from "lucide-react";
import SearchLocation from "../components/ui/SearchLocation";
import TooltipCard from "../components/ui/TooltipCard";
import { fetchAllTooltips } from "../utils/homeHelpers";

// ─── Module Card Component ─────────────────────────────────────
const ModuleCard = ({ title, desc, icon: Icon, color, path, onClick }) => (
  <button
    onClick={() => onClick(path)}
    className="group relative bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 text-left transition-all hover:shadow-xl hover:scale-[1.02] flex flex-col justify-between min-h-[280px]"
  >
    <div>
      <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center text-white mb-6 shadow-lg shadow-current/20`}>
        <Icon size={28} strokeWidth={2.5} />
      </div>
      <h3 className="text-2xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
    </div>
    
    <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-50">
      <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-blue-600 transition-colors">Launch Module</span>
      <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
        <ArrowRight size={16} strokeWidth={3} />
      </div>
    </div>
  </button>
);

export default function Home({ user, location, setLocation, isModalOpen }) {
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [showTooltipPopup, setShowTooltipPopup] = useState(false);
  const [tooltips, setTooltips] = useState([]);

  useEffect(() => {
    setTooltips(fetchAllTooltips());
  }, []);

  const handleNavigate = (path) => {
    navigate(path);
  };

  if (!location) return <div className="h-screen flex items-center justify-center font-bold text-slate-400 animate-pulse uppercase tracking-widest text-xs">Syncing Geo-Context...</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        body { font-family: 'Outfit', sans-serif; cursor: default; }
      `}</style>

      {/* Global Location Controller */}
      <SearchLocation
        currentLocation={location}
        onLocationUpdate={setLocation}
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
      />

      {/* 🌟 HERO SECTION */}
      <header className="relative pt-20 pb-16 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full mb-8">
             <Settings size={14} className="animate-spin-slow" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em]">FloodCast Module Hub</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] mb-8">
             Intelligent <br/> Risk Analysis.
          </h1>
          
          <p className="max-w-2xl mx-auto text-slate-500 text-lg mb-12 font-medium leading-relaxed">
            Real-time flood prediction, rainfall tracking, and citizen safety <br className="hidden md:block"/> 
            mapping infrastructure for Pakistan.
          </p>

          <button
            onClick={() => setShowSearch(true)}
            className="group relative px-10 py-5 bg-slate-900 text-white font-black uppercase tracking-[0.25em] text-[11px] rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 border-4 border-white"
          >
            <div className="flex items-center gap-4">
               <Search size={16} strokeWidth={3} className="text-blue-400" />
               <span>Area: {location.name}</span>
            </div>
          </button>
        </div>
      </header>

      {/* 🚀 MODULE GRID */}
      <main className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <ModuleCard 
          title="Flood Analysis" 
          desc="Real-time river level monitoring and prediction modeling."
          icon={Activity}
          color="bg-blue-600"
          path="/flood"
          onClick={handleNavigate}
        />
        <ModuleCard 
          title="Rainfall" 
          desc="Analyzing precipitation patterns and future rainfall intensity."
          icon={CloudRain}
          color="bg-sky-500"
          path="/rain"
          onClick={handleNavigate}
        />
        <ModuleCard 
          title="Safety Zones" 
          desc="mapping evacuation areas and citizen safe zones."
          icon={ShieldCheck}
          color="bg-emerald-600"
          path="/safety"
          onClick={handleNavigate}
        />
        <ModuleCard 
          title="Sustainability" 
          desc="Society suitability checks and industrial growth analysis."
          icon={BarChart3}
          color="bg-indigo-600"
          path="/sustainability"
          onClick={handleNavigate}
        />
      </main>

      {/* ✅ PERSISTENT ACTION FAB */}
      {!isModalOpen && createPortal(
        <div className="fixed bottom-12 right-12 z-[1000] flex flex-col gap-4">
          <button
            onClick={() => setShowTooltipPopup(true)}
            className="w-16 h-16 rounded-full bg-slate-900 border-4 border-white text-white flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95 group"
          >
            <Info size={24} strokeWidth={2.5} className="group-hover:rotate-12 transition-transform" />
          </button>
        </div>,
        document.body
      )}

      {/* ✅ INFO POPUP */}
      {showTooltipPopup && createPortal(
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[10000] p-6">
          <div className="bg-white rounded-[40px] shadow-2xl max-w-4xl w-full p-12 space-y-10 relative overflow-hidden animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowTooltipPopup(false)}
              className="absolute top-10 right-10 text-slate-300 hover:text-slate-900 transition-colors"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold uppercase tracking-widest">Documentation</div>
              <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-none mb-8">System <br/>Intelligence</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 overflow-y-auto max-h-[50vh] pr-4 custom-scrollbar">
                {tooltips.map((tip) => (
                  <TooltipCard key={tip._id} title={tip.title} content={tip.content} />
                ))}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}