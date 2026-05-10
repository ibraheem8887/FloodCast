import React, { useState } from "react";
import { 
  Waves, 
  CloudRain, 
  ShieldCheck, 
  Leaf, 
} from "lucide-react";

const navItems = [
  { id: "flood", icon: Waves, label: "Flood Prediction", color: "text-primary" },
  { id: "rainfall", icon: CloudRain, label: "Rainfall Analysis", color: "text-cyan-400" },
  { id: "safe", icon: ShieldCheck, label: "Safe Execution", color: "text-safe" },
  { id: "sustainability", icon: Leaf, label: "Sustainability", color: "text-warning" },
];

export default function Sidebar({ activeTab, onTabChange }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <aside 
      className={`fixed left-0 top-0 h-screen bg-bg-card border-r border-white/5 z-50 transition-all duration-300 ease-in-out group ${
        isExpanded ? "w-64" : "w-16"
      }`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="flex flex-col h-full py-6">
        {/* Logo Icon */}
        <div className="flex items-center px-4 mb-10 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-primary flex-shrink-0 flex items-center justify-center shadow-lg shadow-primary/20">
            <Waves className="w-5 h-5 text-bg-base" />
          </div>
          <span className={`ml-4 font-syne font-black text-xl tracking-tighter transition-opacity duration-300 ${isExpanded ? "opacity-100" : "opacity-0"}`}>
            FLOOD<span className="text-primary">CAST</span>
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-2 px-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group/btn ${
                activeTab === item.id 
                  ? "bg-white/5 text-white" 
                  : "text-gray-500 hover:bg-white/5 hover:text-gray-300"
              }`}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 transition-colors ${
                activeTab === item.id ? item.color : "group-hover/btn:text-white"
              }`} />
              <span className={`ml-4 font-medium text-sm whitespace-nowrap transition-opacity duration-300 ${
                isExpanded ? "opacity-100" : "opacity-0 invisible group-hover:visible"
              }`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}
