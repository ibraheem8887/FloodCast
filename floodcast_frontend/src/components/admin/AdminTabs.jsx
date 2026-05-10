import { BarChart3, Users, FileText, Activity } from "lucide-react";

export default function AdminTabs({ active, setActive }) {
  const tabs = [
    { id: "overview", label: "Overview", icon: <BarChart3 size={20} /> },
    { id: "users", label: "Users", icon: <Users size={20} /> },
    { id: "reports", label: "Reports", icon: <FileText size={20} /> },
    { id: "monitor", label: "Monitor", icon: <Activity size={20} /> },
  ];

  return (
    <div className="bg-white border-b shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = active === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              className={`
                flex items-center gap-2 px-8 py-4 text-sm font-medium 
                transition-all relative
                ${isActive ? "text-gray-900" : "text-gray-500 hover:text-gray-800"}
              `}
            >
              {/* Icon */}
              <span
                className={`
                  transition-all
                  ${isActive ? "text-gray-900 scale-110" : "text-gray-400"}
                `}
              >
                {tab.icon}
              </span>

              {/* Label */}
              {tab.label}

              {/* Active underline indicator */}
              {isActive && (
                <span className="absolute left-0 bottom-0 w-full h-[3px] bg-gray-900 rounded-full"></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
