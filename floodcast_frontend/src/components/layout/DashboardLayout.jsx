import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { detectUserLocation } from "../../utils/homeHelpers";

const DEFAULT_PAK = { lat: 30.3753, lng: 69.3451, name: "Pakistan" };

export default function DashboardLayout({ children, user }) {
  const [activeTab, setActiveTab] = useState("flood");
  const [location, setLocation] = useState(null);

  // Initialize user location
  useEffect(() => {
    detectUserLocation(DEFAULT_PAK).then((loc) => setLocation(loc));
  }, []);

  const handleLocationUpdate = (newLoc) => {
    setLocation(newLoc);
  };

  return (
    <div className="flex min-h-screen bg-bg-base text-gray-200">
      {/* Persistent Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 ml-16 group-hover:ml-64">
        {/* Top Navigation */}
        <TopBar 
          location={location} 
          onLocationUpdate={handleLocationUpdate} 
          user={user}
        />

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-12 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
             {React.Children.map(children, child => {
               if (React.isValidElement(child)) {
                 return React.cloneElement(child, { location, activeTab });
               }
               return child;
             })}
          </div>
        </main>
      </div>
    </div>
  );
}
