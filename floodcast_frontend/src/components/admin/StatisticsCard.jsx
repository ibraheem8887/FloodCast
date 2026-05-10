import { Users, FileText, MapPin } from "lucide-react";

export default function StatisticsCard({ title, value, icon, color = "blue" }) {
  const icons = {
    users: <Users className="w-8 h-8" />,
    "file-text": <FileText className="w-8 h-8" />,
    "map-pin": <MapPin className="w-8 h-8" />,
  };

  return (
    <div
      className="
        bg-white 
        shadow-lg 
        rounded-2xl 
        p-6 
        border 
        hover:shadow-xl 
        transition-all 
        flex 
        items-center 
        gap-5
      "
    >
      {/* Icon */}
      <div
        className={`
          p-4 rounded-xl bg-${color}-100 text-${color}-600
        `}
      >
        {icons[icon]}
      </div>

      {/* Text Content */}
      <div>
        <p className="text-gray-600 text-sm font-medium">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 mt-1">{value}</h3>
      </div>
    </div>
  );
}
