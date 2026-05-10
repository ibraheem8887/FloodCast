import React, { useState } from "react";
import { createPortal } from "react-dom";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import {
  HelpCircle, FileText, AlertTriangle, CheckCircle2, X,
  Droplets, Thermometer, Mountain, Waves, Target, MapPin
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import FloodReportForm from "../reports/FloodReportForm";
import ModuleToolkit from "../ui/ModuleToolkit";
import predictionService from "../../services/predictionService";
import { getCircleColor, defaultPrediction, normalizeCoords, mapRiskLevel } from "../../utils/floodHelpers";
import TermTooltip from "../ui/TermTooltip";

/* ─── Map auto-updater ───────────────────────────────────────────────────── */
function MapUpdater({ lat, lng }) {
  const map = useMap();
  React.useEffect(() => {
    map.setView([lat, lng], 12, { animate: true });
  }, [lat, lng, map]);
  return null;
}

/* ─── Severity config ────────────────────────────────────────────────────── */
const SEV = {
  Low:      { bg: "bg-emerald-500", trackBg: "bg-emerald-100", badge: "bg-emerald-100 text-emerald-700", text: "text-emerald-600", bar: "#10b981", icon: CheckCircle2, label: "You're Safe",            sub: "No immediate action needed." },
  Moderate: { bg: "bg-amber-500",   trackBg: "bg-amber-100",   badge: "bg-amber-100 text-amber-700",   text: "text-amber-600",   bar: "#f59e0b", icon: AlertTriangle, label: "Stay Alert",            sub: "Monitor the situation closely." },
  High:     { bg: "bg-red-500",     trackBg: "bg-red-100",     badge: "bg-red-100 text-red-700",       text: "text-red-600",     bar: "#ef4444", icon: AlertTriangle, label: "Take Action",           sub: "Move valuables to higher floors." },
  Extreme:  { bg: "bg-rose-700",    trackBg: "bg-rose-100",    badge: "bg-rose-100 text-rose-800",     text: "text-rose-700",    bar: "#be123c", icon: AlertTriangle, label: "Evacuate Immediately",  sub: "Contact local authorities now." },
};

/* ─── 7-day bar chart ────────────────────────────────────────────────────── */
function ForecastBar({ day, date, probability, rainfall }) {
  const pct = Math.round(probability * 100);
  const color = pct >= 80 ? "#be123c" : pct >= 50 ? "#ef4444" : pct >= 20 ? "#f59e0b" : "#10b981";
  const shortDate = new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <div className="flex flex-col items-center gap-1 flex-1">
      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">{pct}%</span>
      <div className="w-full rounded-full overflow-hidden bg-slate-100" style={{ height: 80, display: "flex", alignItems: "flex-end" }}>
        <div
          style={{ width: "100%", height: `${Math.max(pct, 4)}%`, backgroundColor: color, borderRadius: 6, transition: "height 1s ease-out" }}
        />
      </div>
      <span className="text-[8px] font-bold text-slate-500 text-center leading-tight">{shortDate}</span>
      <span className="text-[8px] text-slate-400 text-center">{rainfall.toFixed(1)}mm</span>
    </div>
  );
}

/* ─── Static info pill ───────────────────────────────────────────────────── */
function InfoPill({ icon: Icon, label, value, color, tooltip }) {
  return (
    <div className="flex items-center gap-3 bg-white border border-slate-100 rounded-2xl px-4 py-3 shadow-sm flex-1 min-w-[140px]">
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={14} strokeWidth={2.5} className="text-white" />
      </div>
      <div>
        <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">
          {tooltip ? <TermTooltip term={label} definition={tooltip} /> : label}
        </p>
        <p className="text-sm font-black text-slate-900 truncate">{value}</p>
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────── */
export default function FloodPrediction({ location }) {
  const [showReport, setShowReport]   = useState(false);
  const [showToolkit, setShowToolkit] = useState(false);
  const [prediction, setPrediction]   = useState(defaultPrediction());
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);

  const coords = normalizeCoords(location);
  const cfg     = SEV[prediction.severity] || SEV.Low;
  const SevIcon = cfg.icon;

  /* ─── Fetch on location change ──────────────────────────────────────── */
  React.useEffect(() => {
    if (!coords?.lat || !coords?.lng) return;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = `${coords.lat}, ${coords.lng}`;
        const res = await predictionService.getPrediction(query);
        
        if (!res.data.success) throw new Error(res.data.message || "Prediction failed");

        /* ── Parse new InferenceEngine response shape ── */
        const d       = res.data.data;
        const day1    = d.day_1_prediction   || {};
        const meta    = d.location_metadata  || {};
        const statics = d.static_features_used || {};
        const forecast = d.seven_day_forecast || [];

        const rawProb  = day1.confidence_score ?? 0;       // 0–1 float
        const prob     = Math.round(rawProb * 100);        // 0–100 int
        const severity = mapRiskLevel(day1.risk_level || "Low");

        let riskType = "Safe";
        if (prob >= 80) riskType = "Extreme Risk";
        else if (prob >= 50) riskType = "High Risk";
        else if (prob >= 20) riskType = "Moderate Risk";

        setPrediction({
          probability:    prob,
          severity,
          riskType,
          district:       meta.matched_district || "Unknown",
          lat:            meta.coordinates?.lat ?? null,
          lon:            meta.coordinates?.lon ?? null,
          matchDistance:  meta.match_distance_km ?? 0,
          rainToday:      day1.rainfall_mm   ?? 0,
          tempToday:      day1.temp_c        ?? 0,
          elevation:      statics.elevation_m    ?? 0,
          drainageScore:  statics.drainage_score ?? 0,
          soilType:       statics.soil_type      ?? "—",
          sevenDayForecast: forecast,
        });
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Network Error");
        setPrediction(defaultPrediction());
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [coords.lat, coords.lng]);

  return (
    <div className="w-full space-y-8">
      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
            Flood Risk <span className="text-red-500">Engine.</span>
          </h2>
          <button
            onClick={() => setShowToolkit(true)}
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-all shadow-sm"
          >
            <HelpCircle size={17} strokeWidth={2.5} />
          </button>
        </div>
        {localStorage.getItem("userToken") && (
          <button
            onClick={() => setShowReport(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] rounded-full shadow-lg hover:bg-red-600 hover:scale-105 active:scale-95 transition-all"
          >
            <FileText size={14} /> Generate Report
          </button>
        )}
      </div>

      {/* ─── Toolkit Modal ───────────────────────────────────────────────── */}
      <ModuleToolkit
        isOpen={showToolkit}
        onClose={() => setShowToolkit(false)}
        title="Flood Danger Guide"
        description="Think of this tool as a 'Danger Radar' for your specific street or city area."
        items={[
          { t: "The Danger Meter (0–100%)", d: "Consider this a battery level for risk. 0% means you are safe. 100% means water is likely to come to your area.", hint: "If you see a score above 50%, start preparing now." },
          { t: "7-Day Forecast",             d: "The bar chart shows the predicted flood probability for each of the next 7 days along with today's rainfall.", hint: "Taller red bars mean higher danger on that day." },
          { t: "Static Profile",             d: "Soil type, elevation, and drainage data are fixed geographic features of your district — they don't change daily.", hint: "Low drainage score + low elevation = higher flood risk." },
        ]}
      />

      {/* ─── Report Modal ─────────────────────────────────────────────── */}
      {showReport && createPortal(
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-start justify-center pt-24 pb-16 overflow-y-auto z-[9999] px-6">
          <div className="bg-white p-8 rounded-[40px] shadow-2xl w-[750px] relative mt-[2vh]">
            <button
              onClick={() => setShowReport(false)}
              className="absolute top-6 right-6 w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center transition-all"
            >
              <X size={18} strokeWidth={3} />
            </button>
            <FloodReportForm location={coords} prediction={prediction} onClose={() => setShowReport(false)} />
          </div>
        </div>,
        document.body
      )}

      {/* ─── Loading ──────────────────────────────────────────────────── */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-12 h-12 border-4 border-red-100 border-t-red-500 rounded-full animate-spin" />
          <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Scanning environmental data…</p>
        </div>
      )}

      {!loading && (
        <>
          {/* ─── Row 1: Map + Risk Card ──────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

            {/* Map */}
            <div
              className="lg:col-span-3 rounded-[40px] border border-slate-100 overflow-hidden relative z-0 shadow-sm"
              style={{ height: 420 }}
            >
              <MapContainer
                center={[coords.lat, coords.lng]}
                zoom={5}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapUpdater lat={coords.lat} lng={coords.lng} />
                <Marker position={[coords.lat, coords.lng]}>
                  <Popup>
                    {prediction.district !== "—" ? prediction.district : "Location"}<br />
                    {(Number(coords.lat) || 0).toFixed(4)}, {(Number(coords.lng) || 0).toFixed(4)}
                  </Popup>
                </Marker>
                <Circle
                  center={[coords.lat, coords.lng]}
                  radius={10000}
                  pathOptions={{ color: getCircleColor(prediction.probability), fillOpacity: 0.2, weight: 2 }}
                />
              </MapContainer>
            </div>

            {/* Risk Panel */}
            <div className="lg:col-span-2 flex flex-col gap-4">

              {error && (
                <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-700 text-sm font-medium">
                  <AlertTriangle size={16} />
                  <span className="text-xs">{error}</span>
                </div>
              )}

              {/* Score Card */}
              <div className="bg-white border border-slate-100 rounded-[32px] p-7 shadow-sm flex flex-col gap-5 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                    <TermTooltip term="Danger Level" definition="A score combining flood chance and terrain vulnerability for your district." />
                  </p>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${cfg.badge}`}>
                    <SevIcon size={12} strokeWidth={3} /> {prediction.severity}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-2 py-2">
                  <div className={`text-[88px] font-black leading-none tracking-tighter ${cfg.text}`}>
                    {prediction.probability}
                  </div>
                  <p className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">
                    <TermTooltip term="% Chance of Flood" definition="Probability from the AI model. Above 50% means prepare now; above 80% means evacuate." />
                  </p>
                </div>

                <div className="space-y-2">
                  <div className={`w-full h-3 ${cfg.trackBg} rounded-full overflow-hidden`}>
                    <div
                      className={`h-full ${cfg.bg} rounded-full transition-all duration-1000 ease-out`}
                      style={{ width: `${prediction.probability}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-black text-slate-300 uppercase tracking-widest">
                    <span>Safe (0)</span><span>Severe (100)</span>
                  </div>
                </div>

                <div className={`${cfg.trackBg} rounded-2xl px-5 py-4`}>
                  <p className={`text-xs font-black ${cfg.text} uppercase tracking-widest`}>{cfg.label}</p>
                  <p className="text-slate-500 text-xs font-medium mt-1">{cfg.sub}</p>
                </div>
              </div>

              {/* District + Risk Type */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white border border-slate-100 rounded-[20px] p-4 shadow-sm">
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">
                    <TermTooltip term="Risk Type" definition="Plain-language rating: Safe, Moderate Risk, High Risk, or Extreme Risk." />
                  </p>
                  <p className="text-sm font-black text-slate-900 truncate">{prediction.riskType}</p>
                </div>
                <div className="bg-white border border-slate-100 rounded-[20px] p-4 shadow-sm">
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1 flex items-center gap-1">
                    <MapPin size={8} /> District
                  </p>
                  <p className="text-sm font-black text-slate-900 truncate">
                    {prediction.district !== "—" ? prediction.district : "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ─── Row 2: Static Features ─────────────────────────────── */}
          <div className="flex flex-wrap gap-3">
            <InfoPill icon={Droplets}     label="Today's Rain"       value={`${Number(prediction.rainToday).toFixed(1)} mm`}  color="bg-blue-500" tooltip="Total mapped rainfall for the current day." />
            <InfoPill icon={Thermometer}  label="Today's Temp"       value={`${Number(prediction.tempToday).toFixed(1)} °C`}  color="bg-orange-500" tooltip="Average temperature today." />
            <InfoPill icon={Mountain}     label="Elevation"          value={`${Number(prediction.elevation).toFixed(0)} m`}    color="bg-indigo-500" tooltip="Height above sea level. Lower elevations flood easier." />
            <InfoPill icon={Waves}        label="Drainage Score"     value={`${prediction.drainageScore} / 5`}                 color="bg-cyan-500" tooltip="How fast water drains. 1 is terrible, 5 is excellent." />
            <InfoPill icon={Target}       label="Soil Type"          value={prediction.soilType}                               color="bg-amber-600" tooltip="Soil composition dictates how much water the ground absorbs."/>
            {prediction.matchDistance > 0 && (
              <InfoPill icon={MapPin}     label="District Distance"  value={`${Number(prediction.matchDistance).toFixed(1)} km`} color="bg-slate-500" tooltip="Distance from exact coordinates to the center of the mapped ML district."/>
            )}
          </div>

          {/* ─── Row 3: 7-Day Forecast Bar Chart ───────────────────── */}
          {prediction.sevenDayForecast.length > 0 && (
            <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">7-Day Flood Forecast</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">AI-predicted flood probability per day · bars = chance of flooding</p>
                </div>
                <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-slate-400">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block"/>Safe</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block"/>Moderate</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block"/>High</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-rose-700 inline-block"/>Extreme</span>
                </div>
              </div>
              <div className="flex items-end gap-3">
                {prediction.sevenDayForecast.map((f) => (
                  <ForecastBar
                    key={f.day}
                    day={f.day}
                    date={f.date}
                    probability={f.flood_probability}
                    rainfall={f.rainfall_forecast_mm}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}