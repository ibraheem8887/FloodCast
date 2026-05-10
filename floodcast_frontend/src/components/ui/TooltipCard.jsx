import React from "react";

export default function TooltipCard({ title, content, icon }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-300 cursor-pointer flex flex-col space-y-3">
      {/* Optional Icon */}
      {icon && (
        <div className="w-10 h-10 flex items-center justify-center bg-blue-100 rounded-full text-blue-600 text-xl">
          {icon}
        </div>
      )}

      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>

      {/* Content */}
      <p className="text-gray-700 text-sm">{content}</p>
    </div>
  );
}
