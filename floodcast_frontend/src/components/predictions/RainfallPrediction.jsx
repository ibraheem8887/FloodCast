import React, { useState, useEffect } from "react";
import { HelpCircle, Thermometer, Droplets, Wind, CloudRain, ChevronDown, ChevronUp } from "lucide-react";
import ModuleToolkit from "../ui/ModuleToolkit";
import TermTooltip from "../ui/TermTooltip";
import { externalServices } from "../../services/externalServices";

export default function RainfallPrediction({ location }) {
  const [rainfallData, setRainfallData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [showToolkit, setShowToolkit] = useState(false);
  const [error, setError] = useState(null);

  const lat = location?.lat || 30.3753;
  const lng = location?.lng || 69.3451;

  useEffect(() => {
    fetchRainfallData();
  }, [lat, lng]);

  const fetchRainfallData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await externalServices.getRainfallForecast(lat, lng);
      
      if (data && data.hourly) {
        const hourly = data.hourly;
        const currentHour = new Date().getHours();
        
        // Ensure properties exist and are arrays
        const rawTemps = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
        const rawPrecip = Array.isArray(hourly.precipitation) ? hourly.precipitation : [];
        const rawHumid = Array.isArray(hourly.relative_humidity_2m) ? hourly.relative_humidity_2m : [];

        const temperatures = rawTemps.slice(currentHour, currentHour + 24);
        const precipitation = rawPrecip.slice(currentHour, currentHour + 24);
        const humidity = rawHumid.slice(currentHour, currentHour + 24);

        // Safe aggregate calculation logic
        const safeAvg = (arr) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
        const safeSum = (arr) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) : 0;
        const safeMax = (arr) => arr.length > 0 ? Math.max(...arr) : 0;

        const avgTemp = safeAvg(temperatures).toFixed(1);
        const totalRain = safeSum(precipitation).toFixed(1);
        const avgHumidity = Math.round(safeAvg(humidity));
        const maxRain = safeMax(precipitation).toFixed(1);

        setRainfallData({
          temperature: avgTemp,
          totalRainfall: totalRain,
          humidity: avgHumidity,
          maxRain: maxRain,
          hourlyData: temperatures.map((temp, idx) => ({
            hour: idx,
            temp: Number(temp) || 0,
            rain: Number(precipitation[idx]) || 0,
            humidity: Number(humidity[idx]) || 0,
          })),
        });
      }
    } catch (err) {
      setError("Failed to fetch weather data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getRainStatus = (mm) => {
    if (mm === 0) return { label: "Clear", color: "text-emerald-500", bg: "bg-emerald-50" };
    if (mm < 2)   return { label: "Drizzle", color: "text-sky-500", bg: "bg-sky-50" };
    if (mm < 10)  return { label: "Moderate", color: "text-blue-500", bg: "bg-blue-50" };
    return             { label: "Heavy", color: "text-red-500", bg: "bg-red-50" };
  };

  const stats = [
    { label: <TermTooltip term="Temperature" definition="The average air temperature in Celsius for the next 24 hours. Above 35°C combined with rain can increase humidity-related health risks." />, value: `${rainfallData?.temperature ?? "--"}°C`, icon: <Thermometer size={22} />, iconBg: "bg-orange-50", iconColor: "text-orange-500" },
    { label: <TermTooltip term="24h Rainfall"  definition="The total amount of rain expected to fall over the next 24 hours measured in millimeters. Think of it as how deep the water would be on a flat surface." />, value: `${rainfallData?.totalRainfall ?? "--"} mm`, icon: <Droplets size={22} />,     iconBg: "bg-sky-50",    iconColor: "text-sky-500" },
    { label: <TermTooltip term="Humidity"      definition="How much water vapour is in the air (%). Above 80% feels very sticky and often means rain is coming soon. High humidity also increases flood risk." />, value: `${rainfallData?.humidity ?? "--"}%`,        icon: <Wind size={22} />,         iconBg: "bg-violet-50", iconColor: "text-violet-500" },
    { label: <TermTooltip term="Peak Rain"     definition="The single highest burst of rainfall expected in one hour. Even 10mm in one hour can cause flash flooding in low-lying streets." />, value: `${rainfallData?.maxRain ?? "--"} mm`,       icon: <CloudRain size={22} />,    iconBg: "bg-blue-50",   iconColor: "text-blue-500" },
  ];

  return (
    <div className="w-full">
      {/* ── Header ── */}
      <div className="mb-10">
        <div className="flex items-center gap-3">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
            Rainfall <span className="text-sky-500">Forecast.</span>
          </h2>
          <button
            onClick={() => setShowToolkit(true)}
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 text-slate-400 hover:text-slate-700 hover:border-slate-200 flex items-center justify-center transition-all shadow-sm"
          >
            <HelpCircle size={17} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <ModuleToolkit
        isOpen={showToolkit}
        onClose={() => setShowToolkit(false)}
        title="Rainfall Guide"
        description="Knowing exactly when the rain peaks helps you plan your day and keep your street clear."
        items={[
          { t: "Rain Intensity (mm)", d: "Think of this as water depth. 1mm is a drizzle. 20mm is a dangerous storm that can lead to urban flooding quickly.", hint: "Stay off the roads if you see numbers above 15mm." },
          { t: "Hourly Plan",         d: "The time chart tells you exactly when the heavy rain will start and stop for the next 24 hours.", hint: "Plan your travel during the low-number hours shown below." },
          { t: "Flash Storms",        d: "In our region, sudden rain often causes more damage than long rain. High humidity usually predicts these spikes.", hint: "Carry an umbrella and cover electronics if Humidity is high." }
        ]}
      />

      {/* ── Loading ── */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Fetching live weather…</p>
        </div>
      )}

      {/* ── Error ── */}
      {!loading && error && (
        <div className="text-center py-20">
          <p className="text-red-500 font-bold mb-6">{error}</p>
          <button onClick={fetchRainfallData} className="px-8 py-3 bg-sky-600 text-white rounded-full font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg">
            Try Again
          </button>
        </div>
      )}

      {/* ── Data ── */}
      {!loading && !error && rainfallData && (
        <div className="space-y-8">
          {/* ── Stats Grid ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {stats.map((s, i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-[32px] p-7 flex flex-col gap-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                <div className={`w-12 h-12 ${s.iconBg} ${s.iconColor} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  {s.icon}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-1">{s.label}</p>
                  <p className="text-2xl font-black text-slate-900 tracking-tighter">{s.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Hourly Section ── */}
          <div className="bg-white border border-slate-100 rounded-[40px] overflow-hidden shadow-sm">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsOpen(!isOpen)}
              onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') setIsOpen(!isOpen); }}
              className="w-full flex items-center justify-between p-8 hover:bg-slate-50 transition-colors cursor-pointer outline-none focus-visible:bg-slate-50"
            >
              <div className="text-left">
                <p className="font-black text-xl text-slate-900 tracking-tight leading-tight">
                  <TermTooltip term="Hourly Forecast" definition="A breakdown of weather conditions hour by hour for the next 24 hours, so you can pick the safest time to travel or go outside." />
                </p>
                <p className="text-slate-400 text-sm font-medium mt-1">Next 24 hours breakdown</p>
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                {isOpen ? <ChevronUp size={18} strokeWidth={2.5} /> : <ChevronDown size={18} strokeWidth={2.5} />}
              </div>
            </div>

            {isOpen && (
              <div className="px-8 pb-8">
                <div className="overflow-x-auto">
                  <div className="flex gap-4 pb-3" style={{ minWidth: "max-content" }}>
                    {rainfallData.hourlyData.map((hour, idx) => {
                      const status = getRainStatus(hour.rain);
                      return (
                        <div
                          key={idx}
                          className={`${status.bg} border border-white rounded-[24px] p-4 flex flex-col items-center gap-2 min-w-[90px] hover:scale-105 hover:shadow-lg transition-all cursor-default`}
                        >
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">+{hour.hour}h</p>
                          <p className={`text-lg font-black ${status.color} tracking-tight`}>{(Number(hour.temp) || 0).toFixed(0)}°</p>
                          <p className={`text-[10px] font-black ${status.color} uppercase`}>{status.label}</p>
                          <p className="text-[10px] text-slate-400 font-bold">{(Number(hour.rain) || 0).toFixed(1)} mm</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
