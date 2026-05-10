import React from "react";

/**
 * ScoreBar component: A visual bar to represent scores (e.g., 0-10).
 */
const ScoreBar = ({ label, score, max = 10, color }) => {
  const numericScore = parseFloat(score);
  const pct = !isNaN(numericScore) ? Math.round((numericScore / max) * 100) : 0;
  const colors = {
    blue:  { bar: "bg-blue-500",  track: "bg-blue-100",  text: "text-blue-600",  badge: "bg-blue-50" },
    amber: { bar: "bg-amber-500", track: "bg-amber-100", text: "text-amber-600", badge: "bg-amber-50" },
    cyan:  { bar: "bg-cyan-500",  track: "bg-cyan-100",  text: "text-cyan-600",  badge: "bg-cyan-50" },
  };
  const c = colors[color] || colors.blue;

  return (
    <div className={`${c.badge} rounded-[24px] p-6 flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</p>
        <span className={`font-black text-xl ${c.text} tracking-tighter`}>
          {score}<span className="text-slate-300 font-bold text-sm">/{max}</span>
        </span>
      </div>
      <div className={`w-full h-2.5 ${c.track} rounded-full overflow-hidden`}>
        <div className={`h-full ${c.bar} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export default ScoreBar;
