import React, { useState } from "react";
import reportService from "../../services/reportService";
import generateFloodReportPDF from "../../utils/pdfHelpers";
import { CheckCircle2, AlertTriangle } from "lucide-react";

export default function FloodReportForm({ location, prediction, onClose }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success'|'error', text: '' }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const payload = {
      title: title || `Flood Report - ${new Date().toLocaleDateString()}`,
      description,
      probability: prediction.probability,
      severity: prediction.severity,
      riskType: prediction.riskType,
      location: {
        lat: location.lat,
        lng: location.lng,
      },
      createdAt: new Date().toISOString()
    };

    try {
      const res = await reportService.createReport(payload);
      const reportId = res.data.reportId || res.data._id || res.data.id;
      
      // Pass the entire prediction state including 7-day forecast
      generateFloodReportPDF(
        payload.title,
        payload.description,
        payload.location,
        prediction, // Full prediction object updated!
        null
      );

      setStatus({ type: 'success', text: `Report #${reportId ? reportId.toString().substring(0,6) : 'saved'} created & PDF downloaded!` });
      setTimeout(() => onClose(), 2000);
      
    } catch (err) {
      console.error("DB Error:", err.message);
      
      try {
        generateFloodReportPDF(
          payload.title,
          payload.description,
          payload.location,
          prediction, 
          null
        );
        setStatus({ type: 'success', text: "PDF downloaded (Warning: Database save failed)" });
        setTimeout(() => onClose(), 2500);
      } catch (pdfErr) {
        console.error("PDF Error:", pdfErr);
        setStatus({ type: 'error', text: "Failed to generate report PDF." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-full">
      <div className="mt-2 mb-6 text-center">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Generate Flood Report</h2>
      </div>

      {status && (
        <div className={`mb-5 p-4 rounded-2xl flex items-center gap-3 text-sm font-bold ${
          status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          {status.text}
        </div>
      )}

      {/* Auto Info Box */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 mb-5 w-full">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <p className="text-slate-500 font-medium">Latitude: <span className="text-slate-900 font-bold">{location.lat.toFixed(4)}</span></p>
          <p className="text-slate-500 font-medium">Longitude: <span className="text-slate-900 font-bold">{location.lng.toFixed(4)}</span></p>
          <p className="text-slate-500 font-medium">Probability: <span className="text-slate-900 font-bold">{prediction.probability}%</span></p>
          <p className="text-slate-500 font-medium">Severity: <span className="text-slate-900 font-bold">{prediction.severity}</span></p>
          <p className="col-span-2 text-slate-500 font-medium">Risk Type: <span className="text-slate-900 font-bold">{prediction.riskType}</span></p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full">
        <div>
          <label className="text-[11px] font-black uppercase tracking-widest text-slate-400">Report Title</label>
          <input
            type="text"
            value={title}
            placeholder="Enter report title..."
            onChange={(e) => setTitle(e.target.value)}
            className="w-full mt-1.5 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm font-medium transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="text-[11px] font-black uppercase tracking-widest text-slate-400">Description</label>
          <textarea
            rows="4"
            value={description}
            placeholder="Describe the flood situation..."
            onChange={(e) => setDescription(e.target.value)}
            className="w-full mt-1.5 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm font-medium transition-all resize-none"
            disabled={loading}
          />
        </div>

        <div className="flex justify-between items-center mt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white text-slate-500 hover:text-slate-900 font-bold text-sm transition-all"
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 transition-all shadow-md"
            disabled={loading}
          >
            {loading ? "Generating..." : "Download Report"}
          </button>
        </div>
      </form>
    </div>
  );
}