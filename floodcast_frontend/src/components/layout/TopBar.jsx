import React, { useState } from "react";
import { 
  Search, 
  MapPin, 
  ChevronRight, 
  Bell, 
  User, 
} from "lucide-react";
import SearchPopup from "./SearchPopup";

export default function TopBar({ location, onLocationUpdate, user }) {
  const [showSearch, setShowSearch] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-bg-base/80 backdrop-blur-md border-b border-white/5 py-4 px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Breadcrumb / Location */}
        <div className="flex items-center space-x-2 text-sm">
          <div className="flex items-center text-gray-500">
            <span className="font-medium">Monitoring</span>
            <ChevronRight className="w-4 h-4 mx-2 opacity-50" />
          </div>
          <button 
            onClick={() => setShowSearch(true)}
            className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/5 group transition-all"
          >
            <MapPin className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
            <span className="font-bold text-white tracking-tight">{location?.name || "Detecting..."}</span>
            <Search className="w-4 h-4 text-gray-500 ml-2" />
          </button>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-6">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-[10px] font-black uppercase text-gray-500 leading-none mb-1">Live Status</span>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-safe rounded-full animate-pulse"></div>
              <span className="text-xs font-bold text-white tracking-wide uppercase">Operational</span>
            </div>
          </div>
          
          <div className="h-8 w-px bg-white/5 mx-2"></div>

          <div className="flex items-center space-x-4">
            <button className="p-2 text-gray-400 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full border-2 border-bg-base"></span>
            </button>
            <div className="flex items-center space-x-3 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary font-bold text-xs ring-1 ring-secondary/30 group-hover:ring-secondary/50 transition-all">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div className="hidden lg:flex flex-col">
                <span className="text-xs font-bold text-white leading-tight">{user?.name || "Guest User"}</span>
                <span className="text-[10px] text-gray-500 font-medium">Standard Member</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSearch && (
        <SearchPopup 
          currentLocation={location} 
          onClose={() => setShowSearch(false)} 
          onUpdate={onLocationUpdate} 
        />
      )}
    </header>
  );
}
