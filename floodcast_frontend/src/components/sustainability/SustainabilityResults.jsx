import React from "react";
import { PieChart } from "lucide-react";
import ScoreBar from "./ScoreBar";
import TermTooltip from "../ui/TermTooltip";
import { SUSTAINABILITY_CATEGORIES } from "../../constants/sustainabilityConstants";

/**
 * SustainabilityResults component: Displays assessment metrics and verdict.
 * Reverted to original design per user request, but with stability guards.
 */
const SustainabilityResults = ({ results }) => {
  if (!results) {
    return (
      <div className="bg-white border border-slate-100 border-dashed rounded-[40px] h-full min-h-[550px] flex flex-col items-center justify-center p-10 text-center shadow-inner gap-6">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-300">
          <PieChart size={36} strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-700 mb-2">No Data Yet</h3>
          <p className="text-slate-400 font-medium text-sm max-w-xs">
            Select a location on the map and click "Analyze This Location" to see the full assessment.
          </p>
        </div>
      </div>
    );
  }

  const cat = SUSTAINABILITY_CATEGORIES[results.category] || SUSTAINABILITY_CATEGORIES.Moderate;

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-700">
      {/* Category Header Card */}
      <div className={`${cat.bg} border ${cat.border} rounded-[40px] p-8 flex items-center justify-between shadow-sm`}>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
            <TermTooltip 
              term="Assessment Result" 
              definition="The overall verdict for this location based on topography, soil, and rainfall data combined into one score." 
            />
          </p>
          <p className="text-3xl font-black text-slate-900 tracking-tighter">
            {(results?.location || "Unknown Location").split(',')[0]}
          </p>
        </div>
        <span className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm uppercase tracking-widest ${cat.badge} shadow-sm`}>
          <cat.icon size={18} /> {results?.category || "N/A"}
        </span>
      </div>

      {/* Overall Score */}
      <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm text-center">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-4">
          <TermTooltip 
            term="Overall Suitability Score" 
            definition="A single number from 0–10 combining topography, soil quality, and rainfall risk. 10 is perfect land, below 5 means significant risks exist." 
          />
        </p>
        <div className={`text-8xl font-black tracking-tighter leading-none ${cat.text}`}>
          {(results?.final_score || 0).toFixed(1)}
        </div>
        <p className="text-slate-300 font-black text-sm uppercase tracking-widest mt-2">out of 10</p>

        {/* Overall bar */}
        <div className="mt-6">
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${cat.bg.replace("bg-", "bg-").replace("-50", "-500")}`}
              style={{ width: `${((results?.final_score || 0) / 10) * 100}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Score Breakdown (Original ScoreBar style) */}
      <div className="grid grid-cols-1 gap-4">
        <ScoreBar 
          label={<TermTooltip term="Topography" definition="How hilly or flat the land is. Flat land near rivers scores low because it fills with water easily. Higher ground scores better." />} 
          score={(results?.topography_score || 0).toFixed(1)} 
          max={10} 
          color="blue" 
        />
        <ScoreBar 
          label={<TermTooltip term="Soil Quality" definition="How solid and stable the ground is. Rocky soil scores high. Sandy or clay-heavy soil can shift or absorb water and scores lower." />} 
          score={(results?.soil_score || 0).toFixed(1)} 
          max={10} 
          color="amber" 
        />
        <ScoreBar 
          label={<TermTooltip term="Rainfall Risk" definition="How much rain this area typically receives and how well the ground handles it. High score means the land drains well even in heavy rainfall." />} 
          score={(results?.rainfall_score || 0).toFixed(1)} 
          max={10} 
          color="cyan" 
        />
      </div>

      {/* Recommendation */}
      <div className={`${cat.bg} border ${cat.border} rounded-[32px] p-7 shadow-sm`}>
        <div className={`flex items-center gap-2 mb-3 ${cat.text}`}>
          <cat.icon size={18} />
          <p className="text-[10px] font-black uppercase tracking-widest">Recommendation</p>
        </div>
        <p className="text-slate-700 font-medium text-sm leading-relaxed">{cat.advice}</p>
        {results?.recommendation && (
          <p className="text-slate-500 font-medium text-sm leading-relaxed mt-2 pt-2 border-t border-black/5">
            "{results.recommendation}"
          </p>
        )}
      </div>
    </div>
  );
};

export default SustainabilityResults;
;
