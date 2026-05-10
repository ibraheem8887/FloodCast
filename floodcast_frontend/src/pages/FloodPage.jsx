import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Search } from "lucide-react";
import FloodPrediction from "../components/predictions/FloodPrediction";
import SearchLocation from "../components/ui/SearchLocation";
import FloodHistoryHistogram from "../components/flood/FloodHistoryHistogram";

export default function FloodPage({ user, location, setLocation }) {
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);

  if (!location) return <div className="h-screen flex items-center justify-center font-bold text-slate-400 animate-pulse uppercase tracking-widest text-xs">Syncing Geo-Context...</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        body { font-family: 'Outfit', sans-serif; }
      `}</style>

      {/* Persistent App Bar */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-[100] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
           <button 
             onClick={() => navigate("/")}
             className="flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors group"
           >
             <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
               <ArrowLeft size={20} />
             </div>
             <span className="font-bold text-sm">Back to Hub</span>
           </button>

           <div className="flex items-center gap-3">
             <div className="text-right hidden md:block">
                <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Active Analysis</div>
                <div className="text-sm font-bold text-slate-900">{location.name}</div>
             </div>
             <button 
               onClick={() => setShowSearch(true)}
               className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
             >
               <Search size={20} strokeWidth={2.5} />
             </button>
           </div>
        </div>
      </div>

      {/* Global Location Controller */}
      <SearchLocation
        currentLocation={location}
        onLocationUpdate={setLocation}
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
      />

      <div className="max-w-7xl mx-auto px-6 pt-12 flex flex-col gap-8">
        <div className="bg-white rounded-[32px] p-10 shadow-sm border border-slate-100">
           <FloodPrediction location={location} user={user} />
        </div>

        <div className="bg-white rounded-[32px] p-10 shadow-sm border border-slate-100">
           <FloodHistoryHistogram lat={location.lat} lon={location.lng} />
        </div>
      </div>
    </div>
  );
}
