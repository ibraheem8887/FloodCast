import React, { useState, useEffect, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Loader2, History, AlertCircle, Maximize, Activity } from "lucide-react";
import predictionService from "../../services/predictionService";
import ModuleToolkit from "../ui/ModuleToolkit";
import TermTooltip from "../ui/TermTooltip";

// ─── CONSTANTS ────────────────────────────────────────────────────────
const METRICS = [
  { id: "Flood_Area_km2", label: "Area per km²", unit: "km²" },
  { id: "Flood_Percent", label: "Flood %", unit: "%" },
  { id: "Flood_Occurred", label: "Occurrence", unit: "count" }
];

const CHART_CONFIG = {
  activeBar: "#3B82F6", 
  inactiveBar: "#F8FAFC",
  grid: "#F1F5F9",
  text: "#64748B",
};

// ─── SUB-COMPONENTS ────────────────────────────────────────────────────

const StatCard = ({ label, value, unit, icon: Icon, term, definition }) => (
  <div className="bg-white border border-slate-100 rounded-[32px] p-10 shadow-sm relative overflow-hidden group transition-all hover:shadow-xl hover:shadow-blue-900/5 min-h-[200px] flex flex-col justify-between">
    <div className="flex items-center justify-between relative z-10">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)]" />
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</span>
        <TermTooltip term={term} definition={definition} />
      </div>
      <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0 group-hover:scale-110 transition-transform">
        <Icon size={20} strokeWidth={2.5} />
      </div>
    </div>
    
    <div className="flex items-baseline gap-3 relative z-10">
      <span className="text-6xl font-black text-blue-600 tracking-tighter leading-none">{value}</span>
      <span className={`font-black text-slate-300 uppercase tracking-widest pt-2 ${unit === "%" ? "text-3xl text-blue-600/20" : "text-lg"}`}>{unit}</span>
    </div>
    
    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-blue-50/30 rounded-full blur-xl group-hover:scale-150 transition-transform" />
  </div>
);

const CustomTooltip = ({ active, payload, label, currentMetricLabel }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white/90 backdrop-blur-md border border-slate-100 p-4 rounded-2xl shadow-xl">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-900">
        {currentMetricLabel}: <span className="text-blue-600">{payload[0].value.toFixed(2)}</span>
      </p>
    </div>
  );
};

// ─── MAIN COMPONENT ────────────────────────────────────────────────────

export default function FloodHistoryHistogram({ lat, lon }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeMetric, setActiveMetric] = useState(METRICS[0]);
  const [districtInfo, setDistrictInfo] = useState(null);
  const [showToolkit, setShowToolkit] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (typeof lat !== "number" || typeof lon !== "number") return;
      setLoading(true);
      setError(null);
      try {
        const response = await predictionService.getFloodHistory(lat, lon);
        const records = response?.data?.records || [];
        const years = Array.from({ length: 11 }, (_, i) => 2015 + i);
        setData(years.map(year => {
          const record = records.find(r => r.Year === year);
          return record ? { ...record } : { Year: year, Flood_Area_km2: 0, Flood_Percent: 0, Flood_Occurred: 0 };
        }));
        if (response?.data) {
          setDistrictInfo({ name: response.data.district || "Unknown District", distance: response.data.distance_km ?? 0 });
        }
      } catch (err) {
        setError("Historical data unavailable for this specific region.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [lat, lon]);

  const peakArea = useMemo(() => {
    if (!data.length) return "0.0";
    return Math.max(...data.map(d => Number(d.Flood_Area_km2) || 0), 0).toFixed(1);
  }, [data]);

  const impactFreq = useMemo(() => {
    if (!data.length) return "0";
    return ((data.filter(d => (Number(d.Flood_Occurred) || 0) > 0).length / data.length) * 100).toFixed(0);
  }, [data]);

  if (loading) return (
    <div className="w-full h-80 flex flex-col items-center justify-center gap-4 bg-slate-50/50 rounded-[32px] border border-slate-100 border-dashed animate-pulse">
      <Loader2 size={32} className="text-blue-500 animate-spin" />
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Hydrating Historical Intelligence...</p>
    </div>
  );

  if (error) return (
    <div className="w-full h-80 flex flex-col items-center justify-center gap-4 bg-red-50/30 rounded-[32px] border border-red-100 border-dashed">
      <AlertCircle size={32} className="text-red-500" />
      <div className="text-center font-black text-slate-900 tracking-tight uppercase leading-none">
        <p className="text-red-500 text-sm">Out of Coverage</p>
        <p className="text-red-300 font-medium text-[10px] lowercase tracking-widest mt-1">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="w-full space-y-10">
      <ModuleToolkit 
        isOpen={showToolkit} onClose={() => setShowToolkit(false)} 
        title="History Guide" description="Understanding historical flood patterns enables better preparedness."
        items={[
          { t: "Area per km²", d: "Total square kilometers impacted by water.", hint: "Compare peaks for major years." },
          { t: "Flood %", d: "Portion of district land submerged.", hint: "Higher % means widespread impact." },
          { t: "Occurrence", d: "Frequency of reported water-logging incidents.", hint: "High frequency suggests flash floods." }
        ]}
      />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
               <History size={24} />
            </div>
            <div>
              <h4 className="text-xl font-black text-slate-900 tracking-tight">{districtInfo?.name}</h4>
              <p className="text-slate-400 text-sm font-medium">Historical Flood</p>
            </div>
        </div>

        <div className="flex items-center gap-3">
          {METRICS.map(m => (
            <button
              key={m.id} onClick={() => setActiveMetric(m)}
              className={`px-5 py-2.5 rounded-full text-[13px] font-bold transition-all border ${
                activeMetric.id === m.id ? "bg-blue-50 border-blue-400 text-blue-700 shadow-sm" : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full bg-white rounded-[32px] border border-slate-100 shadow-sm p-10 overflow-hidden">
        <div className="w-full h-[350px] relative transition-all">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={350} debounce={1}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 20 }}>
              <CartesianGrid vertical={false} strokeDasharray="0" stroke={CHART_CONFIG.grid} />
              <XAxis dataKey="Year" axisLine={false} tickLine={false} tick={{ fill: CHART_CONFIG.text, fontSize: 13, fontWeight: 500 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: CHART_CONFIG.text, fontSize: 13, fontWeight: 500 }} />
              <Tooltip content={<CustomTooltip currentMetricLabel={activeMetric.label} />} cursor={{ fill: 'rgba(248, 250, 252, 0.8)', radius: 12 }} />
              <Bar dataKey={activeMetric.id} radius={[8, 8, 8, 8]} barSize={40}>
                {data.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry[activeMetric.id] > 0 ? CHART_CONFIG.activeBar : CHART_CONFIG.inactiveBar} className="transition-all duration-300 hover:fill-blue-600" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
          <StatCard label="Peak Area" value={peakArea} unit="km²" icon={Maximize} definition="Max geographical area flooded in a single recorded year." />
          <StatCard label="Impact Freq." value={impactFreq} unit="%" icon={Activity} definition="Percentage of years with at least one flood record." />
      </div>
    </div>
  );
}
